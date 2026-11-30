# Qaldyq — which bin does it go in?

**Point your phone at a piece of trash. Qaldyq tells you which of Kazakhstan's three waste fractions it belongs to, on-device, refuses to guess when it isn't sure, and learns from your corrections.**

*Qaldyq* (қалдық) means "waste" in Kazakh.

**Live demo:** https://bekdauletbol.github.io/qaldyq/ (no trash at hand? tap one of the sample photos)

## The problem

Kazakhstan sorts household waste into three fractions: **dry** (paper, cardboard, metal, plastic, glass), **wet** (food, organics, everything else) and **hazardous** (electronics, batteries, mercury lamps, medicines, medical waste). The requirements were amended again on 9 November 2026 and now say that separately collected fractions must not be mixed at any later stage, transport included.

Astana has more than 17,000 eco-bins and removes about 1,200 tonnes of waste every day, yet many residents still don't sort. The rules are simple on paper. At the bin, the questions aren't: is a greasy pizza box dry? A wine glass? A dead phone? One wrong item (food in the dry bin, a battery anywhere) can spoil a whole batch of recyclables or start a fire in a garbage truck.

## What it does

1. **Take a photo** of one item. Nothing is uploaded: the model runs in the browser.
2. **Get the bin**: Dry, Wet or Hazardous, with a one-line prep tip ("Empty it, squash it, keep the cap on").
3. **"Not sure" is an answer.** If the model's belief doesn't map clearly to a known item, or two bins are nearly tied, Qaldyq says so instead of guessing.
4. **Safety rule:** if there is a 20%+ chance an item is hazardous (e.g. a lighter that looks like a bottle), it is never silently sent to a yard bin.
5. **Teach it.** Tap the right bin when it is wrong or unsure. Qaldyq stores that photo's embedding and uses nearest neighbours next time (few-shot personalisation, on-device).
6. **See your impact**: items sorted per fraction, and how many were kept out of the dry bin.
7. **Sample photos** (openly licensed, from Wikimedia Commons) so anyone can try it in 5 seconds.
8. **English and Russian** interface.

## How the ML works

```
photo ──► MobileNet v2 (TensorFlow.js, in the browser)
            ├─ top-5 ImageNet classes ──► 140+ classes mapped to a fraction + tip
            │                               └─ decide(): coverage, margin, hazard rule ──► Dry / Wet / Hazardous / Not sure
            └─ 1280-d embedding ──► k-NN over your own corrections (cosine ≥ 0.8) ──► overrides the generic answer
```

- **Mapping** (`sorting.js`): 140+ ImageNet classes mapped by hand to a fraction and a bilingual prep tip. A test checks that every key is a real ImageNet class name.
- **Decision** (`decide()`): the probability mass of mapped classes is summed per fraction. The answer is refused when coverage is under 25% of the top-5 mass, when the margin between the top two fractions is under 15%, or when the hazard share is 20% or more and hazardous is not the winner.
- **Personalisation** (`knn()`): corrections are stored as rounded embeddings (about 8 KB each, capped at 200) in `localStorage` and matched by cosine similarity, with k = 3.

## Run it

It's a static site, so there is no build step.

```bash
python3 -m http.server 8000   # then open http://localhost:8000
node test.mjs                 # 15 unit tests for the sorting logic
```

To publish: push to GitHub, then **Settings → Pages → Deploy from branch → main / root**.

## Known limitations (honest list)

- ImageNet has no class for some common items: aluminium drink cans, yoghurt cups, Tetra Pak, batteries on their own. These usually come back as "Not sure", and the user's correction teaches the app.
- MobileNet sees one dominant object. A photo of a full bin is not supported.
- Accuracy on real Astana waste has **not been measured yet**. The next step is a labelled set of 200+ photos taken locally, with a published confusion matrix.
- Corrections live in one browser. Sharing them between users (federated or pooled) is future work.
- Local drop-off points for hazardous waste and e-waste are not on a map yet. They need a verified data source, for example the EcoQolday platform used in Astana's *Таза үй – Таза Ел* project.

## Built with

TensorFlow.js 4.22, `@tensorflow-models/mobilenet` 2.1.1 (pretrained, Apache-2.0), plain HTML/CSS/JS.

**AI disclosure:** code was written with the help of an AI coding assistant (Claude). The idea, the rules mapping and the testing were reviewed by the author.

## Credits

Sample photos are from Wikimedia Commons; the author and licence are shown under each photo in the app.

## License

Code: MIT.

## Sources

- Separate-collection requirements amended 9 Nov 2026 — Zakon.kz: https://www.zakon.kz/pravo/6539083-razdelnyy-sbor-musora-utochneny-trebovaniya.html
- 17,000+ eco-bins and about 1,200 t/day in Astana — 24.kz: https://24.kz/ru/news/social/702587-bolee-17-tysyach-eko-kontejnerov-ustanovili-v-astane
- *Таза үй – Таза Ел* yard-collection project in Astana — gov.kz: https://www.gov.kz/memleket/entities/ecogeo/press/news/details/1253156?lang=ru
