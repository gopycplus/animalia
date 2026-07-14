# Owl Conlang — Final Spec v1 (Hoot-Stretch System)

## What changed from the old cipher, and why

This version fully replaces the base-6 cipher (`hoo`/`whoo`/`hooo`/`whooo`/…)
with a clean deterministic stretch algorithm — the same structural shift that
Cat and Dog just went through. The old system optimized for decodability
(guaranteed round-trip), but that trade doesn't matter for Owl either: the
chat pipeline stores the real English text alongside the encoded version, so
the "toggle" doesn't need decode.

**Why the change:** the old cipher produced outputs that felt mechanical and
repetitive (every word was a fixed-length sequence of hoot-syllables). This
version optimizes for "looks and sounds like an owl," full stop.

---

## 1. Core rule, in one sentence

Every word gets replaced by a same-length stretch of `hoo`, `woo`, or
occasionally `twoo`, preserving letter order/continuity and the original
capitalization pattern character-by-character.

---

## 2. The algorithm, step by step

### Step 1 — Tokenize
Split input into word-tokens and passthrough-tokens (spaces, punctuation,
numbers, emoji). Only word-tokens get transformed; everything else is copied
through unchanged. Apostrophes split words (`"don't"` → `don` + `'` + `t`),
so each half is transformed independently.

### Step 2 — Pick a root for this word
Choose deterministically between three allowed roots — `hoo` (3 letters:
h, o, o), `woo` (3 letters: w, o, o), or `twoo` (4 letters: t, w, o, o) —
based on something intrinsic to the word itself (e.g. derived from its
letters), so the **same word always picks the same root**, but different
words naturally end up distributed across all three flavors.

The frequency should roughly approximate: ~40 % `hoo`, ~40 % `woo`,
~20 % `twoo`. The `twoo` root is reserved for words that feel "emphatic" —
longer words (5+ letters), words ending in a stressed syllable, or those
with double letters — adding a sharper, more insistent hoot for emphasis.

### Step 3 — Compare root length to target length
Let `target` = number of letters in the original word, `root_len` =
length of the chosen root (3 or 4).

- **If `target == root_len`**: use the root as-is, no changes needed.
- **If `target > root_len`**: stretch (Step 4).
- **If `target < root_len`**: truncate from the end (Step 5).

### Step 4 — Stretching (for words longer than the root)
The extra letters needed (`target - root_len`) get distributed **across the
root's existing letter-slots**, never reordered — letters only multiply in
place, which is what keeps the output still clearly readable as the original
root no matter how stretched it gets.

Concretely: for `twoo` (slot 1 = `t`, slot 2 = `w`, slot 3 = `o`,
slot 4 = `o`), each extra letter needed gets assigned to one of these
slots — chosen deterministically from the original word — and that slot's
letter gets repeated one additional time.

**Worked example** — 6-letter target, root `woo` (3 letters), 3 extras:
- Suppose the distribution lands as: slot 1 (`w`) +1, slot 2 (`o`) +1,
  slot 3 (`o`) +1
- Result: `ww` + `oo` + `oo` → **`wwoooo`** (6 letters total)

A different 6-letter word, same root, might pile all 3 extras onto
slot 3 → **`wooooo`**.

### Step 5 — Truncation (for words shorter than the root)
Cut from the end, keep the front intact (so the recognizable first letter
is never lost):

| Target length | `hoo`-root result | `woo`-root result | `twoo`-root result |
|---|---|---|---|
| 1 | `h` | `w` | `t` |
| 2 | `ho` | `wo` | `tw` |
| 3 | `hoo` (no truncation) | `woo` (no truncation) | `two` |
| 4 | — | — | `twoo` (no truncation) |

### Step 6 — Apply case, character by character
For each position `i` in the word, if the **original** letter at position
`i` was uppercase, the **output** letter at position `i` is also uppercase;
otherwise lowercase.

**Example:** `"Hi"` (H=upper, i=lower) → root `hoo` truncated to 2 →
`ho` → apply case → **`Ho`**

**Example:** `"WHY"` (all upper, 3 letters) → root `woo` (already 3) →
all positions uppercased → **`WOO`**

### Step 7 — Reassemble
Rejoin transformed words with the original passthrough tokens
(spaces, punctuation, numbers) exactly where they were.

---

## 3. Worked examples, full sentences

**"Who is wise?"**
- `Who` → 3 letters, Titlecase → could select `hoo` or `woo` exactly → `Hoo` / `Woo`
- `is` → 2 letters, lowercase → `ho` or `wo` or `tw`
- `wise` → 4 letters, lowercase → could select `twoo` (emphatic length) →
  `twoo` exactly
- Full: **`Hoo ho twoo?`** *(illustrative — actual output depends on
  the deterministic distribution rule you implement)*

**"THE OLD OAK"**
- `THE` → 3 letters, all upper → `HOO` or `WOO`
- `OLD` → 3 letters, all upper → whichever root selected, all uppercased
- `OAK` → 3 letters, all upper → same
- Full: **`HOO WOO HOO`** (for example)

**"Hoot. Hoot. Hoot."**
- `Hoot` → 4 letters, Titlecase → could select `twoo` exactly → `Twoo`
- Repetition produces identical output each time (deterministic).
- Full: **`Twoo. Twoo. Twoo.`**

---

## 4. Edge cases

- **1-letter words** (`"a"`, `"I"`): truncate to single letter of whichever
  root was selected (`h`/`w`/`t`, uppercase if the original was uppercase).
- **Apostrophes** (`"don't"`): treat as two word-tokens (`don`, `t`)
  separated by a passthrough `'` — each half gets its own independent
  hoot-stretch, apostrophe stays put.
- **Numbers and emoji**: not matched by the word-token pattern, pass
  through unchanged.
- **Mixed-case words** (`"iPhone"`): case mapping is purely positional
  (Step 6), so it naturally handles any mixed-case pattern without
  needing a special rule.

---

## 5. Why this is no longer reversible, and why that's fine

Many different English words share the same length (e.g. every 3- or 4-letter
word), so they all draw from the same small pool of possible outputs.
Given only the owl-text, there's no way to know which original word
produced it — decode can't recover the source text.

**This doesn't affect Chat**, though: the chat pipeline already stores the
real English reply *and* the owl-text side by side (see `ChatResponse` —
`real_text` and `encoded_text` are both present), so the "toggle" mechanic
never actually depended on decoding — it was just switching which
pre-computed string is displayed.

---

## 6. What's intentionally NOT in this version

- No base-N cipher / syllable dictionary
- No grammar rules — every word transforms independently, sentence
  structure stays exactly as English wrote it
- No attempt to make decode work; this is a one-way transform

---

## 7. Open decisions before implementing

1. **The deterministic distribution rule for Step 4** — needs a concrete
   formula (e.g. derived from the original word) so the same word always
   stretches identically. Worth locking down before coding.
2. **The root-choice rule for Step 2** (`hoo` vs `woo` vs `twoo`) — same
   requirement, needs one concrete deterministic formula with roughly
   40/40/20 split.
3. **When `twoo` should trigger** — longer words (5+ letters) or words with
   double letters are good candidates for the emphatic twoo root, but the
   formula should be purely letter-based (not semantic) to stay simple.
