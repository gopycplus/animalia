from abc import ABC, abstractmethod
from collections.abc import AsyncGenerator


class BaseAIProvider(ABC):
    @abstractmethod
    async def generate(self, messages: list[dict], **kwargs) -> str:
        ...

    @abstractmethod
    async def generate_stream(self, messages: list[dict], **kwargs) -> AsyncGenerator[str, None]:
        ...
        yield ""  # pragma: no cover