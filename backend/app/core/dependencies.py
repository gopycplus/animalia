from fastapi import Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_session
from app.services.chat import ChatService
from app.services.animal_engine.registry import AnimalRegistry
from app.services.ai_generation.providers.openai_provider import OpenAIProvider


async def get_db_session() -> AsyncSession:
    async for session in get_session():
        yield session


async def get_animal_registry() -> AnimalRegistry:
    return AnimalRegistry()


async def get_ai_provider() -> OpenAIProvider:
    return OpenAIProvider()


async def get_chat_service(
    db: AsyncSession = Depends(get_db_session),
    registry: AnimalRegistry = Depends(get_animal_registry),
    ai_provider: OpenAIProvider = Depends(get_ai_provider),
) -> ChatService:
    return ChatService(db=db, animal_registry=registry, ai_provider=ai_provider)
