import uuid
from datetime import datetime

from pydantic import BaseModel

from app.schemas.message import MessageResponse


class ConversationCreate(BaseModel):
    animal_slug: str = "cat"


class ConversationResponse(BaseModel):
    id: uuid.UUID
    animal_id: uuid.UUID
    title: str | None = None
    created_at: datetime
    updated_at: datetime
    messages: list[MessageResponse] = []

    class Config:
        from_attributes = True


class ConversationListItem(BaseModel):
    id: uuid.UUID
    animal_slug: str | None = None
    title: str | None = None
    created_at: datetime
    updated_at: datetime
    message_count: int = 0
    last_message_preview: str | None = None

    class Config:
        from_attributes = True
