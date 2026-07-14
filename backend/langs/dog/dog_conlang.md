# Dog Conlang — Final Spec v1 (Woof-Stretch System)

## What changed from the old cipher, and why

This version fully replaces the base-14 cipher (`woof`/`arf`/`bork`/`yap`/…) with
a clean deterministic stretch algorithm — the same structural shift that Cat just
went through. The old system optimized for decodability (guaranteed round-trip),
but that trade doesn't matter for Dog either: the chat pipeline stores the real
English text alongside the encoded version, so the "toggle" doesn't need decode.

**Why the change:** the old cipher produced outputs that felt mechanical and
repetitive (every word was a fixed-length sequence of bark-syllables). This
version optimizes for "looks and sounds like a dog," full stop.

---

## 1. Core rule, in one sentence

Every word gets replaced by a same-length stretch of `woof`, `arf`, or
occasionally `rrrr`, preserving letter order/continuity and the original
capitalization pattern character-by-character.

---

## 2. The algorithm, step by step

### Step 1 — Tokenize
Same as before: split input into word-tokens and passthrough-tokens
(spaces, punctuation, numbers, emoji). Only word-tokens get transformed;
everything else is copied through unchanged. Apostrophes split words
(`"don't"` → `don` + `'` + `t`), so each half is transformed independently.

### Step 2 — Pick a root for this word
Choose deterministically between three allowed roots — `woof` (4 letters:
w, o, o, f), `arf` (3 letters: a, r, f), or `rrrr` (4 letters: r, r, r, r) —
based on something intrinsic to the word itself (e.g. derived from its
letters), so the **same word always picks the same root**, but different
words naturally end up distributed across all three flavors.

The frequency should roughly approximate: ~50 % `woof`, ~35 % `arf`,
~15 % `rrrr` (reserved for words that "feel growly" — harsh consonants,
short emphatic words, or negatives). This keeps the output predominantly
bark-like while adding texture.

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

Concretely: for `woof` (slot 1 = `w`, slot 2 = `o`, slot 3 = `o`,
slot 4 = `f`), each extra letter needed gets assigned to one of these
slots — chosen deterministically from the original word — and that slot's
letter gets repeated one additional time.

**Worked example** — 7-letter target, root `woof` (4 letters), 3 extras:
- Suppose the distribution lands as: slot 2 (`o`) +1, slot 3 (`o`) +1,
  slot 4 (`f`) +1
- Result: `w` + `oo` + `oo` + `ff` → **`woooofff`** (7 letters total)

A different 7-letter word, same root, might pile all 3 extras onto
slot 4 → **`wooffff`**.

### Step 5 — Truncation (for words shorter than the root)
Cut from the end, keep the front intact (so the recognizable first letter
is never lost):

| Target length | `woof`-root result | `arf`-root result | `rrrr`-root result |
|---|---|---|---|
| 1 | `w` | `a` | `r` |
| 2 | `wo` | `ar` | `rr` |
| 3 | `woo` | `arf` (no truncation) | `rrr` |
| 4 | `woof` (no truncation) | — | `rrrr` (no truncation) |

### Step 6 — Apply case, character by character
For each position `i` in the word, if the **original** letter at position
`i` was uppercase, the **output** letter at position `i` is also uppercase;
otherwise lowercase.

**Example:** `"Go"` (G=upper, o=lower) → root `woof` truncated to 2 →
`wo` → apply case → **`Wo`**

**Example:** `"HEY"` (all upper, 3 letters) → root `arf` (already 3) →
all positions uppercased → **`ARF`**

### Step 7 — Reassemble
Rejoin transformed words with the original passthrough tokens
(spaces, punctuation, numbers) exactly where they were.

---

## 3. Worked examples, full sentences

**"Who's a good boy?"**
- `Who` → 3 letters, Titlecase → root `arf` exactly → `Arf`
- `s` → 1 letter, lowercase → depending on root: `w`, `a`, or `r`
- `a` → 1 letter, lowercase → single letter from whichever root
- `good` → 4 letters, lowercase → could select `woof` exactly → `woof`
  (deterministic — same every time for `good`)
- `boy` → 3 letters, lowercase → could select `arf` exactly → `arf`
- Full: **`Arf w a woof arf?`** *(illustrative — actual output depends on
  the deterministic distribution rule you implement)*

**"STOP BARKING"**
- `STOP` → 4 letters, all upper → `WOOF`
- `BARKING` → 7 letters, all upper → stretched `woof`/`arf`/`rrrr` variant,
  all uppercased
- Full: **`WOOF <BARKING-stretch, all caps>`**

**"No. Bad dog."**
- `No` → 2 letters, Titlecase → `Wo` or `Ar` or `Rr`
- `Bad` → 3 letters, Titlecase → possibly `rrrr`-root (growly word) truncated
  → `Rrr` — the growl root adds texture here
- `dog` → 3 letters, lowercase → `arf` exactly → `arf`
- Full: **`Wo. Rrr arf.`**

---

## 4. Edge cases

- **1-letter words** (`"a"`, `"I"`): truncate to single letter of whichever
  root was selected (`w`/`a`/`r`, uppercase if the original was uppercase).
- **Apostrophes** (`"don't"`): treat as two word-tokens (`don`, `t`)
  separated by a passthrough `'` — each half gets its own independent
  woof-stretch, apostrophe stays put.
- **Numbers and emoji**: not matched by the word-token pattern, pass
  through unchanged.
- **Mixed-case words** (`"iPhone"`): case mapping is purely positional
  (Step 6), so it naturally handles any mixed-case pattern without
  needing a special rule — whatever the case pattern looked like
  letter-by-letter, the output mirrors it exactly.

---

## 5. Why this is no longer reversible, and why that's fine

Many different English words share the same length (e.g. every 3- or 4-letter
word), so they all draw from the same small pool of possible outputs.
Given only the dog-text, there's no way to know which original word
produced it — decode can't recover the source text.

**This doesn't affect Chat**, though: the chat pipeline already stores the
real English reply *and* the dog-text side by side (see `ChatResponse` —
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
2. **The root-choice rule for Step 2** (`woof` vs `arf` vs `rrrr`) — same
   requirement, needs one concrete deterministic formula with roughly
   50/35/15 split.
3. **When `rrrr` should trigger** — words with harsh consonants (k, t, p, b,
   d, g) or negative meaning are good candidates, but the formula should
   be purely letter-based (not semantic) to stay simple.
