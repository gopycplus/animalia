from pydantic import BaseModel


class ChatRequest(BaseModel):
    conversation_id: str | None = None
    animal_slug: str = "cat"
    message: str
    language_mode: str = "transformed"


class ChatResponse(BaseModel):
    conversation_id: str
    message_id: str
    role: str
    content: str
    raw_content: str | None = None
