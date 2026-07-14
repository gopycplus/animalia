# Cat Conlang — Final Spec v3 (Meow-Stretch System)

## What changed from v1/v2, and why

This version fully replaces the vocabulary CSV, the base-N cipher, the
letter-substitution fallback, and the grammar-particle layer (tense
particles, negation prefix, plural reduplication) — all of that is gone.
The Translator feature is also being removed, since this system is no
longer strictly reversible (see §5).

**Why the change:** the old system optimized hard for correctness
(guaranteed decodability) at the cost of visual charm and simplicity —
which turned out to be the wrong trade for what this project actually
needs. This version optimizes for "looks and feels like a cat," full stop.

---

## 1. Core rule, in one sentence

Every word gets replaced by a same-length stretch of `meow` or `myaow`,
preserving letter order/continuity and the original capitalization pattern
character-by-character.

---

## 2. The algorithm, step by step

### Step 1 — Tokenize
Same as before: split input into word-tokens and passthrough-tokens
(spaces, punctuation, numbers, emoji). Only word-tokens get transformed;
everything else is copied through unchanged.

### Step 2 — Pick a root for this word
Choose deterministically between the two allowed roots — `meow` (4
letters: m, e, o, w) or `myaow` (5 letters: m, y, a, o, w) — based on
something intrinsic to the word itself (e.g. derived from its letters),
so the **same word always picks the same root**, but different words
naturally end up split across both flavors. This is what keeps a whole
sentence from looking monotonous (all `meow`, all the time).

### Step 3 — Compare root length to target length
Let `target` = number of letters in the original word, `root_len` =
length of the chosen root (4 or 5).

- **If `target == root_len`**: use the root as-is, no changes needed.
- **If `target > root_len`**: stretch (Step 4).
- **If `target < root_len`**: truncate from the end (Step 5).

### Step 4 — Stretching (for words longer than the root)
This is the part that changed most from the last draft. The extra
letters needed (`target - root_len`) get distributed **across the root's
existing letter-slots**, not just piled onto the last letter.

Concretely: think of the root as a fixed sequence of slots in order
(for `meow`: slot 1 = `m`, slot 2 = `e`, slot 3 = `o`, slot 4 = `w`).
Each extra letter needed gets assigned to one of these slots — chosen
deterministically from the word itself, so results are reproducible —
and that slot's letter gets repeated one additional time. **Slot order
never changes** — letters only get thicker in place, never reordered,
which is what keeps the output still clearly readable as "meow" no
matter how stretched it gets.

**Worked example** — 7-letter target, root `meow` (4 letters), 3 extras
to distribute:
- Suppose the distribution lands as: slot 1 (`m`) +1, slot 3 (`o`) +1,
  slot 4 (`w`) +1
- Result: `mm` + `e` + `oo` + `ww` → **`mmeooww`** (7 letters total)

A different 7-letter word, same root, might distribute its 3 extras
differently — e.g. all onto slot 4 — producing **`meowwww`** instead.
Same mechanism, visibly different texture, because the distribution
is derived from each word individually.

### Step 5 — Truncation (for words shorter than the root)
Cut from the end, keep the front intact (so the recognizable `m...`
opening is never lost):

| Target length | `meow`-root result |
|---|---|
| 1 | `m` |
| 2 | `me` |
| 3 | `meo` |
| 4 | `meow` (no truncation needed) |

### Step 6 — Apply case, character by character
This is a straight positional mapping — much simpler than the old
Titlecase/ALLCAPS system, and more precise:

For each position `i` in the word, if the **original** letter at
position `i` was uppercase, the **output** letter at position `i` is
also uppercase; otherwise lowercase.

**Example:** `"Hi"` (H=upper, i=lower) → root truncated to 2 letters →
`me` → apply case → **`Me`**

**Example:** `"STOP"` (all upper, 4 letters) → root `meow` (already 4) →
all positions uppercased → **`MEOW`**

### Step 7 — Reassemble
Rejoin transformed words with the original passthrough tokens
(spaces, punctuation, numbers) exactly where they were.

---

## 3. Worked examples, full sentences

**"Hi, is dinner ready?"**
- `Hi` → 2 letters, Titlecase → `Me`
- `is` → 2 letters, lowercase → `me`
- `dinner` → 6 letters, lowercase, root `meow` + 2 extras distributed
  (example distribution) → `meoloww`... *(illustrative — actual output
  depends on the deterministic distribution rule you implement)*
- `ready` → 5 letters, lowercase → could select `myaow` root exactly
  (5 letters, no stretching needed) → `myaow`
- Punctuation `,` and `?` pass through unchanged
- Full: **`Me, me <dinner-stretch>, myaow?`**

**"STOP RUNNING"**
- `STOP` → 4 letters, all upper → `MEOW`
- `RUNNING` → 7 letters, all upper → stretched `meow`/`myaow` variant,
  all uppercased
- Full: **`MEOW <RUNNING-stretch, all caps>`**

---

## 4. Edge cases

- **1-letter words** (`"a"`, `"I"`): truncate to just `m` (or `M` if the
  original was uppercase, as with `"I"`).
- **Apostrophes** (`"don't"`): treat as two word-tokens (`don`, `t`)
  separated by a passthrough `'` — each half gets its own independent
  meow-stretch, apostrophe stays put.
- **Numbers and emoji**: not matched by the word-token pattern, pass
  through unchanged (same as always).
- **Mixed-case words** (`"iPhone"`): case mapping is purely positional
  (Step 6), so it naturally handles any mixed-case pattern without
  needing a special rule — whatever the case pattern looked like
  letter-by-letter, the output mirrors it exactly.

---

## 5. Why this is no longer reversible, and why that's fine

Many different English words share the same length (e.g. every 4-letter
word), so they all draw from the same small pool of possible outputs.
Given only the cat-text, there's no way to know which original word
produced it — decode can't recover the source text.

**This is why the Translator feature is being removed.** It doesn't
affect Chat, though: the chat pipeline already stores the real English
reply *and* the cat-text side by side (see `ChatResponse` — `real_text`
and `encoded_text` are both present), so the "toggle" mechanic never
actually depended on decoding cat-text back to English — it was just
switching which pre-computed string is displayed. Nothing about Chat's
core mechanic breaks here.

---

## 6. What's intentionally NOT in this version anymore

- No vocabulary dictionary / CSV
- No grammar particles (tense, negation, plurals) — every word transforms
  independently, sentence structure stays exactly as English wrote it
- No `l/ch/j/th/x/qu` phoneme-avoidance rules — moot, since the only
  sounds in play now are the letters within `meow`/`myaow` themselves
- No Translator (Animal → English direction)

## 7. Open decisions before implementing

1. **The deterministic distribution rule for Step 4** — needs a concrete
   formula (e.g. derived from summing the word's own letters) so the same
   word always stretches identically. Worth locking down before coding.
2. **The root-choice rule for Step 2** (`meow` vs `myaow`) — same
   requirement, needs one concrete deterministic formula.
3. **Dog and Owl** — this document only covers Cat. Once you're happy
   with how Cat reads in practice, the same structure (pick 1-2 soft root
   words per animal, e.g. dog could use `woof`/`arf`, owl `hoo`/`whoo`)
   carries over directly.
