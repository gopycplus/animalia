import json
import re
import uuid
from collections.abc import AsyncGenerator

from sqlalchemy import select
from sqlalchemy.exc import ProgrammingError
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.ensure_tables import ensure_tables
from app.models.animal import Animal
from app.models.conversation import Conversation
from app.models.message import Message
from app.schemas.chat import ChatResponse
from app.services.ai_generation.base import BaseAIProvider
from app.services.animal_engine.base import AnimalPlugin
from app.services.animal_engine.registry import AnimalRegistry


def _generate_title(message: str) -> str:
    words = message.strip().split()
    title_words = words[:5]
    title = " ".join(title_words)
    if len(title) > 100:
        title = title[:100]
    return title if title else "New Chat"


def _tokenize(text: str) -> list[tuple[str, bool]]:
    parts = re.findall(r"[a-zA-Z]+|[^a-zA-Z]+", text)
    return [(p, bool(re.match(r"^[a-zA-Z]+$", p))) for p in parts]


async def _stream_transform(
    raw_stream: AsyncGenerator[str, None],
    plugin: AnimalPlugin,
    language_mode: str,
) -> AsyncGenerator[str, None]:
    buffer = ""
    async for chunk in raw_stream:
        buffer += chunk
        while True:
            m = re.match(r"^([a-zA-Z]+)([^a-zA-Z]*)", buffer)
            if m:
                word = m.group(1)
                sep = m.group(2)
                if language_mode == "transformed":
                    encoded = plugin.transform_word(word)
                    if encoded:
                        yield encoded + sep
                else:
                    yield word + sep
                buffer = buffer[m.end() :]
            else:
                m = re.match(r"^([^a-zA-Z]+)", buffer)
                if m:
                    yield m.group(1)
                    buffer = buffer[m.end() :]
                else:
                    break

    if buffer:
        if language_mode == "transformed":
            encoded = plugin.transform_word(buffer)
            if encoded:
                yield encoded
        else:
            yield buffer


class ChatService:
    def __init__(
        self,
        db: AsyncSession,
        animal_registry: AnimalRegistry,
        ai_provider: BaseAIProvider,
    ):
        self._db = db
        self._registry = animal_registry
        self._ai = ai_provider

    async def chat(
        self,
        message: str,
        animal_slug: str = "cat",
        conversation_id: str | None = None,
        language_mode: str = "transformed",
        user_id: str | None = None,
    ) -> ChatResponse:
        plugin = self._registry.get(animal_slug)
        if plugin is None:
            raise ValueError(f"Unknown animal: {animal_slug}")

        conv_id = uuid.UUID(conversation_id) if conversation_id else uuid.uuid4()

        animal = await self._get_or_create_animal(plugin)
        conversation = await self._get_or_create_conversation(conv_id, animal.id, user_id)

        user_msg = Message(conversation_id=conversation.id, role="user", content=message)
        self._db.add(user_msg)
        await self._db.flush()

        if not conversation.title:
            conversation.title = _generate_title(message)
            self._db.add(conversation)

        await self._db.flush()

        history = await self._build_history(conversation.id)
        prompt = plugin.modify_prompt(
            "You are a character in a chat. Speak using normal English words — no animal sounds, articulations, or onomatopoeia."
        )
        ai_messages = [{"role": "system", "content": prompt}] + history

        raw_response = await self._ai.generate(ai_messages)

        transformed = raw_response
        if language_mode == "transformed":
            transformed = plugin.transform_response(raw_response)

        assistant_msg = Message(
            conversation_id=conversation.id,
            role="assistant",
            content=transformed,
        )
        self._db.add(assistant_msg)
        await self._db.commit()
        await self._db.refresh(assistant_msg)

        return ChatResponse(
            conversation_id=str(conversation.id),
            message_id=str(assistant_msg.id),
            role="assistant",
            content=transformed,
            raw_content=raw_response if language_mode == "original" else None,
        )

    async def chat_stream(
        self,
        message: str,
        animal_slug: str = "cat",
        conversation_id: str | None = None,
        language_mode: str = "transformed",
        user_id: str | None = None,
    ) -> AsyncGenerator[str, None]:
        plugin = self._registry.get(animal_slug)
        if plugin is None:
            raise ValueError(f"Unknown animal: {animal_slug}")

        conv_id = uuid.UUID(conversation_id) if conversation_id else uuid.uuid4()

        animal = await self._get_or_create_animal(plugin)
        conversation = await self._get_or_create_conversation(conv_id, animal.id, user_id)

        user_msg = Message(conversation_id=conversation.id, role="user", content=message)
        self._db.add(user_msg)
        await self._db.flush()

        if not conversation.title:
            conversation.title = _generate_title(message)
            self._db.add(conversation)

        await self._db.flush()

        history = await self._build_history(conversation.id)
        prompt = plugin.modify_prompt(
            "You are a character in a chat. Speak using normal English words — no animal sounds, articulations, or onomatopoeia."
        )
        ai_messages = [{"role": "system", "content": prompt}] + history

        collected_parts: list[str] = []
        raw_stream = self._ai.generate_stream(ai_messages)
        async for token in _stream_transform(raw_stream, plugin, language_mode):
            collected_parts.append(token)
            yield f"data: {json.dumps({'token': token})}\n\n"

        full_content = "".join(collected_parts).strip()

        assistant_msg = Message(
            conversation_id=conversation.id,
            role="assistant",
            content=full_content,
        )
        self._db.add(assistant_msg)
        await self._db.commit()
        await self._db.refresh(assistant_msg)

        yield f"data: {json.dumps({'done': True, 'conversation_id': str(conversation.id), 'message_id': str(assistant_msg.id)})}\n\n"

    async def _get_or_create_animal(self, plugin: AnimalPlugin) -> Animal:
        try:
            stmt = select(Animal).where(Animal.slug == plugin.profile.slug)
            result = await self._db.execute(stmt)
            animal = result.scalar_one_or_none()
            if animal is None:
                p = plugin.profile
                animal = Animal(
                    slug=p.slug,
                    name=p.name,
                    personality=p.personality,
                    system_prompt_modifier=p.system_prompt_modifier,
                    behavior_rules="\n".join(p.behavior_rules),
                )
                self._db.add(animal)
                await self._db.flush()
            return animal
        except ProgrammingError:
            await ensure_tables()
            stmt = select(Animal).where(Animal.slug == plugin.profile.slug)
            result = await self._db.execute(stmt)
            animal = result.scalar_one_or_none()
            if animal is None:
                raise
            return animal

    async def _get_or_create_conversation(
        self, conv_id: uuid.UUID, animal_id: uuid.UUID, user_id: str | None = None
    ) -> Conversation:
        stmt = select(Conversation).where(Conversation.id == conv_id)
        result = await self._db.execute(stmt)
        conv = result.scalar_one_or_none()
        if conv is None:
            conv = Conversation(id=conv_id, animal_id=animal_id, user_id=user_id)
            self._db.add(conv)
            await self._db.flush()
            return conv
        if conv.user_id != user_id:
            raise ValueError("Conversation not found")
        return conv

    async def _build_history(self, conversation_id: uuid.UUID) -> list[dict]:
        stmt = (
            select(Message)
            .where(Message.conversation_id == conversation_id)
            .order_by(Message.created_at)
        )
        result = await self._db.execute(stmt)
        messages = result.scalars().all()
        return [{"role": m.role, "content": m.content} for m in messages]
