# Consciousness

Pradeep Gawandi’s *Journey of Life* under `public/blogs/consciousness/`. The website serves the nine checked-in static pages independently of the portfolio’s React runtime. The blog archive links directly to `/blogs/consciousness/index.html`. Vercel also redirects the short URL there.

## Edit the publication

From the repository root run `npm run build:consciousness` after an editorial change, then `npm run build` and `npm run preview`. A normal Vite build copies the checked-in static publication. Use HTTP for testing because browser file URLs can block the JSON requests.

* `story.txt` contains one record per original slide. The five fields are heading, first-person adaptation, context title, explanatory note and comma-separated reading keys. A vertical bar separates fields. The paragraph mark starts another paragraph.
* `library.mjs` contains chapter boundaries, readings, spelling variants and the glossary.
* `build.mjs` adds the verse readings, worked examples, illustrations, picture transcriptions, accessible table, navigation and metadata. It generates HTML, the search index, cue data and sitemap. The original wording is distinct from the first-person adaptation.
* Edit the stylesheet and reader script directly in `public/blogs/consciousness`. The reader fetches the index on first query. The original presentation images load only in replay. Text, glossary, source notes and chapter links are available in static HTML.
* `verify.mjs` checks original object coverage, query destinations, internal assets, chapter anchors, and each replay event and frame. Its expected counts refer to the October 2026 deck.
* The canonical origin defaults to `https://arnvfolio.vercel.app` from the portfolio's archive tests. Set the environment variable `SITE_ORIGIN` before regenerating for a different public domain. The chapter sitemap is at `/blogs/consciousness/sitemap.xml`. Search engines choose which URLs to index.

## Updating the source presentation

The rendering outputs are included. The original deck and speaker notes stay out of the public directory. Re-import is only necessary for a changed presentation. Check any changes to slide numbers, object IDs, motion types and picture positions before reusing this process.

1. Run `python consciousness/extract.py "path-to-presentation.pptx"` using Python 3 to read the slide XML, text, shape bounds and animation sequences.
2. On Windows with PowerPoint installed, run `./consciousness/export.ps1 -Deck "path-to-presentation.pptx" -Folder "existing-private-render-directory"`. PowerPoint renders an untitled read-only copy. Keep the PNG intermediates outside the public site.
3. Run `node consciousness/frames.cjs "existing-private-render-directory"` with Sharp available to Node. This encodes lossless WebP states and isolates pixel changes for the moving layers. Run the editorial build again.
4. Test the automatic loop sequence on slides 3–4, transitions on 5 and 11, the two paragraph builds on 15 and 24, the orientation of GIFs on 2, 33, 49 and 52, and simultaneous exits on 50–51. Group motion, warp and playback pacing approximate PowerPoint. The slide text remains available outside the replay.

## Speaker notes and editorial checks

* 5–6, 8–9 cover the continuum model, life and measurement. Repeated simulation material is merged at 8.
* 14, 16–18 and 25 supply reasoning and the scale of the circles. The hierarchy is also revisited at 53.
* 27–31 and 34 cover restraints, embodied perception, doṣas, prāṇa, particle scales and teaching. The prāṇa material continues at 39.
* 36–41 and 43–45 supply distinctions about habit, the three guṇas, attention and absorption. The damaged crystal quotation on 43 is identified through the comparison in Yoga Sūtra 1.41. The short “Strings” cue on 45 is covered with the scale diagram on 53.
* 46–49 concern attention, self and liberation. The manual analogy recurs on 40. Social rankings are identified as additions to the source commentary.
* 56–58 cover the three peace invocations, desires and the chariot. The chariot is introduced earlier, at 24, beside manas.
* 63 preserves the reading list and summarises the attributed closing reflection. Repeated text, rough speaker prompts and the full wording of third-party quotations are not reproduced as editorial prose.

## Release review

Before public release, check the final domain, rights to redistribute the original embedded artwork and GIFs, and accuracy of the Sanskrit and Marathi renderings with the author. The reference list distinguishes material used in the edition from the original bibliography. Original slides reflect the author’s terminology and are presented for context. No new analytics, remote fonts or search services are required. Fonts carry their individual license files. The two new paintings are AI-generated illustrations.

