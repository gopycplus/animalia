import uuid
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy import select, func as sa_func
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.core.dependencies import get_db_session
from app.core.auth import optional_user, UserSession
from app.models.conversation import Conversation
from app.models.message import Message
from app.models.animal import Animal
from app.schemas.conversation import ConversationResponse, ConversationListItem, ConversationCreate

router = APIRouter(prefix="/conversations", tags=["conversations"])


class UpdateTitleBody(BaseModel):
    title: str



def _apply_user_filter(stmt, user_id: str | None):
    if user_id:
        return stmt.where(Conversation.user_id == user_id)
    return stmt.where(Conversation.user_id.is_(None))


@router.post("", response_model=ConversationResponse, status_code=201)
async def create_conversation(
    body: ConversationCreate,
    db: AsyncSession = Depends(get_db_session),
    user: UserSession | None = Depends(optional_user),
):
    stmt = select(Animal).where(Animal.slug == body.animal_slug)
    result = await db.execute(stmt)
    animal = result.scalar_one_or_none()
    if animal is None:
        raise HTTPException(status_code=400, detail=f"Unknown animal: {body.animal_slug}")

    conv = Conversation(animal_id=animal.id, user_id=user.id if user else None)
    db.add(conv)
    await db.commit()
    await db.refresh(conv)
    return ConversationResponse(
        id=conv.id,
        animal_id=conv.animal_id,
        title=conv.title,
        created_at=conv.created_at,
        updated_at=conv.updated_at,
        messages=[],
    )


@router.get("", response_model=list[ConversationListItem])
async def list_conversations(
    db: AsyncSession = Depends(get_db_session),
    user: UserSession | None = Depends(optional_user),
):
    user_id = user.id if user else None

    subq = (
        select(
            Message.conversation_id,
            sa_func.max(Message.created_at).label("last_msg_at"),
        )
        .group_by(Message.conversation_id)
        .subquery()
    )

    stmt = (
        select(Conversation, Animal.slug, subq.c.last_msg_at)
        .outerjoin(Animal, Conversation.animal_id == Animal.id)
        .outerjoin(subq, Conversation.id == subq.c.conversation_id)
    )
    stmt = _apply_user_filter(stmt, user_id)
    stmt = stmt.order_by(sa_func.coalesce(subq.c.last_msg_at, Conversation.created_at).desc())

    result = await db.execute(stmt)
    rows = result.all()

    items = []
    for conv, animal_slug, last_msg_at in rows:
        count_stmt = (
            select(sa_func.count())
            .select_from(Message)
            .where(Message.conversation_id == conv.id)
        )
        count_result = await db.execute(count_stmt)
        message_count = count_result.scalar() or 0

        preview = None
        if message_count > 0:
            last_stmt = (
                select(Message)
                .where(Message.conversation_id == conv.id)
                .order_by(Message.created_at.desc())
                .limit(1)
            )
            last_result = await db.execute(last_stmt)
            last_msg = last_result.scalar_one_or_none()
            if last_msg:
                preview = last_msg.content[:100] if len(last_msg.content) > 100 else last_msg.content

        items.append(ConversationListItem(
            id=conv.id,
            animal_slug=animal_slug,
            title=conv.title,
            created_at=conv.created_at,
            updated_at=last_msg_at or conv.created_at,
            message_count=message_count,
            last_message_preview=preview,
        ))

    return items


@router.get("/{conversation_id}", response_model=ConversationResponse)
async def get_conversation(
    conversation_id: uuid.UUID,
    db: AsyncSession = Depends(get_db_session),
    user: UserSession | None = Depends(optional_user),
):
    user_id = user.id if user else None
    stmt = (
        select(Conversation)
        .where(Conversation.id == conversation_id)
        .options(selectinload(Conversation.messages))
    )
    stmt = _apply_user_filter(stmt, user_id)
    result = await db.execute(stmt)
    conv = result.scalar_one_or_none()
    if conv is None:
        raise HTTPException(status_code=404, detail="Conversation not found")

    return ConversationResponse(
        id=conv.id,
        animal_id=conv.animal_id,
        title=conv.title,
        created_at=conv.created_at,
        updated_at=conv.updated_at,
        messages=[
            {
                "id": m.id,
                "role": m.role,
                "content": m.content,
                "created_at": m.created_at,
            }
            for m in conv.messages
        ],
    )


@router.put("/{conversation_id}", response_model=ConversationResponse)
async def update_conversation(
    conversation_id: uuid.UUID,
    body: UpdateTitleBody,
    db: AsyncSession = Depends(get_db_session),
    user: UserSession | None = Depends(optional_user),
):
    user_id = user.id if user else None
    stmt = (
        select(Conversation)
        .where(Conversation.id == conversation_id)
        .options(selectinload(Conversation.messages))
    )
    stmt = _apply_user_filter(stmt, user_id)
    result = await db.execute(stmt)
    conv = result.scalar_one_or_none()
    if conv is None:
        raise HTTPException(status_code=404, detail="Conversation not found")

    conv.title = body.title
    conv.updated_at = datetime.now(timezone.utc)
    await db.commit()
    await db.refresh(conv)

    return ConversationResponse(
        id=conv.id,
        animal_id=conv.animal_id,
        title=conv.title,
        created_at=conv.created_at,
        updated_at=conv.updated_at,
        messages=[
            {
                "id": m.id,
                "role": m.role,
                "content": m.content,
                "created_at": m.created_at,
            }
            for m in conv.messages
        ],
    )


@router.delete("/{conversation_id}", status_code=204)
async def delete_conversation(
    conversation_id: uuid.UUID,
    db: AsyncSession = Depends(get_db_session),
    user: UserSession | None = Depends(optional_user),
):
    user_id = user.id if user else None
    stmt = select(Conversation).where(Conversation.id == conversation_id)
    stmt = _apply_user_filter(stmt, user_id)
    result = await db.execute(stmt)
    conv = result.scalar_one_or_none()
    if conv is None:
        raise HTTPException(status_code=404, detail="Conversation not found")

    await db.delete(conv)
    await db.commit()
