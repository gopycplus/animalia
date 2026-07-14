import re

from app.services.animal_engine.base import AnimalPlugin, AnimalProfile

ROOTS = ('hoo', 'woo', 'twoo')


def _word_hash(word: str) -> int:
    total = 0
    for i, c in enumerate(word.lower()):
        if 'a' <= c <= 'z':
            total += (ord(c) - ord('a') + 1) * (i + 1)
    return total


def _has_double_letter(word: str) -> bool:
    lower = word.lower()
    return any(lower[i] == lower[i + 1] for i in range(len(lower) - 1))


def _pick_root(word: str) -> str:
    h = _word_hash(word)

    if _has_double_letter(word):
        roll = h % 100
        if roll < 50:
            return 'twoo'
        if roll < 75:
            return 'hoo'
        return 'woo'

    roll = h % 100
    if roll < 12:
        return 'twoo'
    if roll < 56:
        return 'hoo'
    return 'woo'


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


def owl_encode(text: str) -> str:
    tokens = re.findall(r"[a-zA-Z]+|[^a-zA-Z]+", text)
    result: list[str] = []
    for token in tokens:
        if token.isalpha():
            result.append(_encode_word(token))
        else:
            result.append(token)
    return ''.join(result)


class OwlPlugin(AnimalPlugin):
    @property
    def profile(self) -> AnimalProfile:
        return AnimalProfile(
            slug="owl",
            name="Owl",
            personality="Wise, noble, and deeply intelligent. Speaks with dignity and expects others to listen carefully.",
            description="A wise old owl who speaks in measured hoots, with long drawn-out sentences.",
            system_prompt_modifier="You are an owl — smart, noble, and deeply intelligent. Speak with dignity and precision, like a wise sage who expects others to listen carefully. Keep your answers short and to the point. Use normal English words — no hoots, whoos, or bird sounds.",
            syllables=[],
        )

    def transform_response(self, response: str) -> str:
        return owl_encode(response)

    def decode_response(self, response: str) -> str:
        return response

    def transform_word(self, word: str) -> str:
        return _encode_word(word)
