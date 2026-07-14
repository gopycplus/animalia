from openai import APIError

from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse

from app.schemas.chat import ChatRequest, ChatResponse
from app.services.chat import ChatService
from app.core.dependencies import get_chat_service
from app.core.auth import optional_user, UserSession

router = APIRouter(prefix="/chat", tags=["chat"])


@router.post("", response_model=ChatResponse)
async def send_message(
    body: ChatRequest,
    service: ChatService = Depends(get_chat_service),
    user: UserSession | None = Depends(optional_user),
):
    try:
        return await service.chat(
            message=body.message,
            animal_slug=body.animal_slug,
            conversation_id=body.conversation_id,
            language_mode=body.language_mode,
            user_id=user.id if user else None,
        )
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except APIError as e:
        status = e.status_code if hasattr(e, "status_code") else 500
        detail = str(e)
        raise HTTPException(status_code=status, detail=detail)


@router.post("/stream")
async def send_message_stream(
    body: ChatRequest,
    service: ChatService = Depends(get_chat_service),
    user: UserSession | None = Depends(optional_user),
):
    try:
        return StreamingResponse(
            service.chat_stream(
                message=body.message,
                animal_slug=body.animal_slug,
                conversation_id=body.conversation_id,
                language_mode=body.language_mode,
                user_id=user.id if user else None,
            ),
            media_type="text/event-stream",
        )
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except APIError as e:
        status = e.status_code if hasattr(e, "status_code") else 500
        detail = str(e)
        raise HTTPException(status_code=status, detail=detail)
