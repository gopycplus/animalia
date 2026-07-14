import re

LETTER_A = ord("a")


def _word_to_number(word: str) -> int:
    value = 0
    for i, c in enumerate(reversed(word)):
        value += (ord(c) - LETTER_A + 1) * (27 ** i)
    return value


def _number_to_word(value: int) -> str:
    chars = []
    while value > 0:
        value -= 1
        chars.append(chr(LETTER_A + (value % 27)))
        value //= 27
    return "".join(reversed(chars))


def _number_to_base(value: int, base: int) -> list[int]:
    if value == 0:
        return [0]
    digits = []
    while value > 0:
        digits.append(value % base)
        value //= base
    return list(reversed(digits))


def _number_from_base(digits: list[int], base: int) -> int:
    value = 0
    for d in digits:
        value = value * base + d
    return value


def _detect_shape(word: str) -> str:
    if word.isupper():
        return "upper"
    if len(word) > 1 and word[0].isupper() and word[1:].islower():
        return "title"
    return "lower"


def _apply_shape(text: str, shape: str) -> str:
    if shape == "upper":
        return text.upper()
    if shape == "title":
        return text[0].upper() + text[1:] if text else text
    return text


def _tokenize(text: str) -> list[tuple[str, bool]]:
    parts = re.findall(r"[a-zA-Z]+|[^a-zA-Z]+", text)
    return [(p, bool(re.match(r"^[a-zA-Z]+$", p))) for p in parts]


def _build_maps(syllables: list[str]) -> tuple[dict, dict]:
    fwd: dict[str, int] = {}
    for digit, syl in enumerate(syllables):
        fwd[syl.lower()] = digit
    return fwd, {}


def _split_syllables(text: str, fwd_map: dict[str, int]) -> list[str] | None:
    if not text:
        return []
    for end in range(len(text), 0, -1):
        candidate = text[:end]
        if candidate in fwd_map:
            rest = _split_syllables(text[end:], fwd_map)
            if rest is not None:
                return [candidate] + rest
    return None


def encode_word(word: str, syllables: list[str], fwd_map: dict[str, int]) -> str:
    if not word:
        return word
    if not word.isalpha():
        return word

    shape = _detect_shape(word)
    lower = word.lower()
    value = _word_to_number(lower)
    base = len(syllables)
    digits = _number_to_base(value, base)
    syl_out = "".join(syllables[d] for d in digits)

    return _apply_shape(syl_out, shape)


def decode_word(word: str, syllables: list[str], fwd_map: dict[str, int]) -> str:
    if not word:
        return word
    if not word.isalpha():
        return word

    shape = _detect_shape(word)
    lower = word.lower()

    parts = _split_syllables(lower, fwd_map)
    if parts is None:
        return word

    digits = [fwd_map[p] for p in parts]
    base = len(syllables)
    value = _number_from_base(digits, base)
    decoded = _number_to_word(value)

    return _apply_shape(decoded, shape)


def encode(text: str, syllables: list[str]) -> str:
    fwd_map, _ = _build_maps(syllables)
    tokens = _tokenize(text)
    result = []
    for token, is_word in tokens:
        if is_word:
            result.append(encode_word(token, syllables, fwd_map))
        else:
            result.append(token)
    return "".join(result)


def decode(text: str, syllables: list[str]) -> str:
    fwd_map, _ = _build_maps(syllables)
    tokens = _tokenize(text)
    result = []
    for token, is_word in tokens:
        if is_word:
            result.append(decode_word(token, syllables, fwd_map))
        else:
            result.append(token)
    return "".join(result)
