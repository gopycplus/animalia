from google import genai
from google.genai import types

from app.core.config import get_settings
from app.services.ai_generation.base import BaseAIProvider


class GeminiProvider(BaseAIProvider):
    def __init__(self):
        settings = get_settings()
        self._client = genai.Client(api_key=settings.google_api_key)
        self._model = settings.gemini_model

    async def generate(self, messages: list[dict], **kwargs) -> str:
        system_instruction = None
        contents: list[types.Content] = []

        for msg in messages:
            if msg["role"] == "system":
                system_instruction = msg["content"]
            else:
                role = "user" if msg["role"] == "user" else "model"
                contents.append(types.Content(
                    role=role,
                    parts=[types.Part(text=msg["content"])],
                ))

        config = types.GenerateContentConfig(
            system_instruction=system_instruction,
        )

        response = await self._client.aio.models.generate_content(
            model=self._model,
            contents=contents,
            config=config,
        )
        return response.text
