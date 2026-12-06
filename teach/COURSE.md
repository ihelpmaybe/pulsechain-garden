# PulseChain Garden — course

How to craft a Garden image: plate → look → prompt → file the winner.  
Not financial advice. The live site is the recipe book — there is no shared generation server.

**Mascot:** none yet — listed on the board mascot **need** roster until art lands.

| Artifact | What |
|----------|------|
| [Garden-image-class.pptx](./Garden-image-class.pptx) | Slideshow (also opens in Google Slides) |
| [SPEECH.md](./SPEECH.md) | Spoken walkthrough — advance on each slide |
| [TEACH-OTHERS.md](./TEACH-OTHERS.md) | How to teach this class |
| [GOOGLE-SLIDES.md](./GOOGLE-SLIDES.md) | Import the deck into Google Slides |
| [../README.md](../README.md) | Clone · build · serve |

## Class length

~15–25 minutes + lab (one plate + one prompt change).

## Outcomes

Learner can:

1. Name the four stops: plate → clean/edit → look → generator with plate attached.  
2. Find a master prompt on the live Garden and copy it.  
3. Attach a plate from Assets / Originals — not a finished meme as the face lock.  
4. Change **one** thing, run, then file the winner with the prompt that actually ran.

## Session plan

| # | Block | Material |
|---|--------|----------|
| 1 | Order of craft | Slides 1–2 · SPEECH |
| 2 | Where Garden stores winners | Slide 3 · live site Recipes / Plates |
| 3 | Lab — one plate, one change | Slide 4 · their generator |

## Rebuild the PPTX (maintainers)

From the presentations vault (sibling of this repo on the operator machine):

```bash
cd presentations
python build_ecosystem_decks.py
```

Then copy `Garden-image-class.pptx` into this `teach/` folder.
