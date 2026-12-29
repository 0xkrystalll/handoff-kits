# Handoff Kits

A static site with 24 handoff kits for moving a project between GPT-6.3 Astra and Claude Opus 5.6. Plain HTML, CSS, and JavaScript. No build step, no dependencies, no tracking.

## Run it locally

```
python -m http.server 4173
```

Then open http://localhost:4173. Opening `index.html` directly from disk does not work, because browsers block loading the kit files that way.

## Publish it

Upload the folder as it is to any static host. Paths are relative, so a subfolder works too.

## Edit the kits

- The text of each kit is in `kits/*.md`.
- Card titles, descriptions, order, filter group (`group`), and icon (`icon`) are in `kits/index.json`. Icons are the `k-` symbols at the top of `index.html`.
- To add a kit, create the Markdown file and add a line to `kits/index.json`. The filters and the zip pick it up. The number 24 in the headline text of `index.html` is written by hand.
- Keep the line `[paste the handoff file template]` in the first prompt. The "Copy with template" button replaces it with the kit's template.
- The site renders headings, paragraphs, flat lists, fenced code, inline code, bold, and links. Tables and nested lists belong inside the fenced templates.

## About the follow gate

The gate runs on trust. It stores `handoff-kits:unlocked` in localStorage after the visitor presses "I followed, unlock". It does not verify the follow, and the Markdown files can still be reached by direct URL. To see the locked state again, remove that key in the browser's developer tools.

## Animation

`js/scene.js` draws the 3D logos and particles with plain WebGL2, and `js/shapes.js` builds the 3D shapes from the two `l-` paths in `index.html`. `js/motion.js` handles text, cards, and the pinned steps. Visitors who prefer reduced motion get a still picture, and browsers without WebGL2 get flat logos.

The GPT and Claude logos are trademarks of OpenAI and Anthropic. This site is not affiliated with either.
