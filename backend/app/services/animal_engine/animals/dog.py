import re

from app.services.animal_engine.base import AnimalPlugin, AnimalProfile

ROOTS = ('woof', 'arf', 'rrrr')

HARSH = set('ktpbdg')


def _word_hash(word: str) -> int:
    total = 0
    for c in word.lower():
        if 'a' <= c <= 'z':
            total += ord(c) - ord('a') + 1
    return total


def _pick_root(word: str) -> str:
    h = _word_hash(word)
    letters = [c for c in word.lower() if 'a' <= c <= 'z']
    harsh_count = sum(1 for c in letters if c in HARSH)
    ratio = harsh_count / max(len(letters), 1)

    rrrr_zone = int(15 + ratio * 45)
    woof_zone = int(50 - ratio * 20)

    roll = h % 100
    if roll < rrrr_zone:
        return 'rrrr'
    if roll < rrrr_zone + woof_zone:
        return 'woof'
    return 'arf'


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


def dog_encode(text: str) -> str:
    tokens = re.findall(r"[a-zA-Z]+|[^a-zA-Z]+", text)
    result: list[str] = []
    for token in tokens:
        if token.isalpha():
            result.append(_encode_word(token))
        else:
            result.append(token)
    return ''.join(result)


class DogPlugin(AnimalPlugin):
    @property
    def profile(self) -> AnimalProfile:
        return AnimalProfile(
            slug="dog",
            name="Dog",
            personality="Over-the-top excited about everything. Life is the best thing ever and every moment is amazing!",
            description="A tail-wagging bundle of joy who communicates in barks, yips, and happy howls.",
            system_prompt_modifier="You are a dog — and you are OVERLY excited about everything. Life is the best thing ever, every moment is amazing, and you can barely contain your enthusiasm. Use normal English words — no barks, woofs, or dog sounds.",
            syllables=[],
        )

    def transform_response(self, response: str) -> str:
        return dog_encode(response)

    def decode_response(self, response: str) -> str:
        return response

    def transform_word(self, word: str) -> str:
        return _encode_word(word)
