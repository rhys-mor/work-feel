# CreditUnionAI News Image Guidelines

## Purpose
Create credible, executive-facing editorial imagery with enough visual range that the publication never looks machine-generated or templated.

## Production standard
- Preferred social/hero size: 1200×630
- Repository format: optimized JPG, PNG, or WebP as appropriate
- Descriptive lowercase kebab-case filename
- Accurate alt text and social metadata
- No text, logos, trademarks, watermarks, confidential data, or recognizable public figures
- No distorted hands or faces and no misleading depiction of a real product or institution

## Required concept-selection workflow
1. Read `automation/image-taxonomy.json` and `automation/image-ledger.json`.
2. Review at least the 20 most recent production images.
3. Generate three concepts with different mediums and subjects.
4. Score all three using `scripts/score-image-concepts.mjs`.
5. Reject concepts that repeat a recent medium, overused palette, boardroom scene, exact visual tuple, or prohibited cliché.
6. Generate the highest-scoring valid concept using the selected generation brief. For News and Insights, choose one recognizable, story-specific focal point with strong contrast at card size. Use the image generator for photographic, tactile, collage, or dimensional concepts. Carry the actual rendered asset into the article package. If generation fails, record the missing asset for recovery and advance other ready stories.
7. Inspect the result at article size and at a 240-pixel card crop. Check that the focal point remains legible and that the depiction supports the headline. Use the actual asset and descriptive alt text in the listing, article and social metadata.
8. Save the image and append its dimensions to `automation/image-ledger.json` in the same production commit.

## Variation dimensions
Rotate medium, subject, composition, perspective, palette, lighting, texture, scene, and central metaphor. A recolor does not count as a new concept.

Use the full taxonomy, including photography, paper-cut, 3D, isometric, collage, ink/linocut, abstract data, macro still life, cinematic conceptual art, and soft editorial illustration. Blue is one palette—not the publication's automatic answer.

## Avoid
Generic glowing brains, robot handshakes, holographic bank buildings, repetitive boardrooms, fake dashboards, decorative circuitry without meaning, and repeated navy/purple scenes.

## Prompt construction
Describe the specific editorial idea, chosen taxonomy dimensions, subject, visual metaphor, and why it fits the article. End with: no readable text, logos, trademarks, watermarks, or recognizable real people; 1200×630 landscape.

## Separate media modules — approved October 1 calendar

Cartoons, source-backed charts and decision cards use `templates/media/` and the media manifest. They are separate editorial modules, with their own source/rights record and accessible text alternative. Intentional editorial labels are permitted inside these modules. This is not an exception to the text-free article hero rules above; do not place a labeled chart or cartoon in the article hero slot. Require auditable dates, units, denominators and uncertainty for charts; label cartoons as editorial interpretation and avoid invented quotations or unsupported allegations.
