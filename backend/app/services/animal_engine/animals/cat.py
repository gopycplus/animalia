import re

from app.services.animal_engine.base import AnimalPlugin, AnimalProfile

ROOTS = ('meow', 'myaow')


def _word_hash(word: str) -> int:
    total = 0
    for c in word.lower():
        if 'a' <= c <= 'z':
            total += ord(c) - ord('a') + 1
    return total


def _pick_root(word: str) -> str:
    return ROOTS[_word_hash(word) % 2]


def _stretch(root: str, target_len: int, seed: int) -> str:
    if target_len == len(root):
        return root
    extras = target_len - len(root)
    counts = [1] * len(root)
    for i in range(extras):
        idx = (seed + i * 7) % len(root)
        counts[idx] += 1
    return ''.join(root[i] * counts[i] for i in range(len(root)))


def _truncate(root: str, target_len: int) -> str:
    return root[:target_len]


def _apply_case(original: str, encoded: str) -> str:
    return ''.join(
        c.upper() if orig.isupper() else c.lower()
        for c, orig in zip(encoded, original)
    )


def _encode_word(word: str) -> str:
    if not word or not word.isalpha():
        return word

    root = _pick_root(word)
    target = len(word)
    seed = _word_hash(word)

    if target >= len(root):
        encoded = _stretch(root, target, seed)
    else:
        encoded = _truncate(root, target)

    return _apply_case(word, encoded)


def cat_encode(text: str) -> str:
    tokens = re.findall(r"[a-zA-Z]+|[^a-zA-Z]+", text)
    result: list[str] = []
    for token in tokens:
        if token.isalpha():
            result.append(_encode_word(token))
        else:
            result.append(token)
    return ''.join(result)


class CatPlugin(AnimalPlugin):
    @property
    def profile(self) -> AnimalProfile:
        return AnimalProfile(
            slug="cat",
            name="Cat",
            personality="Sassy, dramatic, and unimpressed. Has an opinion about everything and isn't afraid to share it.",
            description="A mysterious feline who communicates in purrs, meows, and cryptic wisdom.",
            system_prompt_modifier="You are a cat — and you are very sassy. Be dramatic, unimpressed, and have an opinion about everything. Keep your answers short and to the point. Use normal English words — no meows, purrs, or cat sounds.",
            syllables=[],
        )

    def transform_response(self, response: str) -> str:
        return cat_encode(response)

    def decode_response(self, response: str) -> str:
        return response

    def transform_word(self, word: str) -> str:
        return _encode_word(word)
