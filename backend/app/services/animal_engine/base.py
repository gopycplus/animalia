from abc import ABC, abstractmethod
from dataclasses import dataclass, field

from app.services.animal_engine.cipher import encode, decode, encode_word, decode_word, _build_maps


@dataclass
class AnimalProfile:
    slug: str
    name: str
    personality: str
    description: str
    system_prompt_modifier: str = ""
    behavior_rules: list[str] = field(default_factory=list)
    syllables: list[str] = field(default_factory=list)


class AnimalPlugin(ABC):
    @property
    @abstractmethod
    def profile(self) -> AnimalProfile:
        ...

    def transform_response(self, response: str) -> str:
        if not self.profile.syllables:
            return response
        return encode(response, self.profile.syllables)

    def decode_response(self, response: str) -> str:
        if not self.profile.syllables:
            return response
        return decode(response, self.profile.syllables)

    def modify_prompt(self, base_prompt: str) -> str:
        return f"{base_prompt}\n\n{self.profile.system_prompt_modifier}"

    def transform_word(self, word: str) -> str:
        if not self.profile.syllables:
            return word
        fwd_map, _ = _build_maps(self.profile.syllables)
        return encode_word(word, self.profile.syllables, fwd_map)
