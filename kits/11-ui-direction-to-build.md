# UI direction to build

GPT-6.3 Astra sets the visual direction. Claude Opus 5.6 builds it without falling back on generic AI styling.

## When to use this handoff

- You want a page that looks like it belongs to one specific product.
- You have a feeling or some references, but no design file.
- Earlier attempts came back with the usual look: purple gradients, three equal feature cards, an emoji on every heading.

## Prompt for the first model

For GPT-6.3 Astra. Attach references if you have them.

```text
Define a visual direction for [page or product]. A different model will build it from your handoff file and will not see this conversation or my references.

About the product: [what it is, who uses it, the one thing this page must achieve]
References and what I like about each: [list]

1. Name one idea that comes from the subject itself: its materials, tools, places, or language. Everything else should follow from it.
2. Turn the idea into exact values: hex colors with their role, typefaces with sizes and weights, spacing scale, corner radius, line and shadow treatment, motion timing.
3. Describe the layout of each section in words, for desktop and for mobile.
4. Write the real copy for headings and buttons. No placeholder text.
5. Pick one memorable element and keep everything around it quiet.
6. Write a "Do not use" list that is specific to this project.
7. Check text contrast against WCAG AA and give the ratio for each text and background pair. If you did not calculate it, write "not calculated".

Fill in the template below as HANDOFF.md.

[paste the handoff file template]
```

## Handoff file template

````markdown
# HANDOFF: build the UI for [page]

From: GPT-6.3 Astra (direction)
To: Claude Opus 5.6 (build)
Date: [YYYY-MM-DD]
The idea in one sentence: [where the look comes from]

## Done
- Colors:
  - Background [hex], surface [hex], text [hex], muted text [hex], accent [hex]
  - Accent is used only for: [places]
- Type: [display face, body face, sizes, weights, line height]
- Space and shape: [scale, radius, lines, shadows]
- Motion: [what moves, how long, what never moves]
- Sections, in order:
  1. [name]: desktop [layout], mobile [layout], copy "[text]"

## Decisions
- Memorable element: [what, and where]
- Do not use: [specific patterns to avoid]
- References and what to take from each: [described in words]

## Open items
- [ ] Assets needed: [photos, logo, font files]
- [ ] Contrast not calculated for: [pairs]
- [ ] Builder decides: [details left open]

## Must-pass checks
- [ ] Every color and size in the code comes from the values above
- [ ] Text contrast meets WCAG AA
- [ ] Works at 375, 768, and 1440 px wide
- [ ] Visible keyboard focus, and reduced motion is respected
- [ ] Nothing from the "Do not use" list appears

## Files touched
- None yet. Build in: `[path]`
````

## Prompt for the second model

For Claude Opus 5.6. Run it in the project folder.

```text
Start by reading HANDOFF.md in full. It defines a visual direction. Build it faithfully.

1. Before writing code, tell me the idea in your own words and name the three places where a generic version of this page would go wrong.
2. Put all values from the file into design tokens first. Do not add new colors, fonts, or radii. If you need one, ask.
3. Build the memorable element first and get it right. Keep the rest quiet.
4. Use the copy exactly as written.
5. Look at the result in a browser at each width in the checks, and compare it with the file section by section. Fix what does not match.
6. Then do a "generic" pass: remove any decoration you added from habit and that the file does not ask for.
7. Run the must-pass checks, report each one, and update HANDOFF.md with every detail you decided yourself.
```

## Filled-in example

A fictional project, shortened.

````markdown
# HANDOFF: build the UI for Tidewell, a tide table for kayakers

From: GPT-6.3 Astra (direction)
To: Claude Opus 5.6 (build)
Date: 2026-04-29
The idea in one sentence: a printed tide table, taped inside a boat hatch

## Done
- Colors:
  - Background #F3F6F4, surface #FFFFFF, text #14282B, muted text #4C6165, accent #C2341D
  - Accent is used only for: the "now" line and the main button
- Type: condensed sans for numbers at 40 px, plain sans for text at 17 px, line height 1.5
- Space and shape: 8 px scale, square corners, 1 px lines, no shadows
- Motion: the "now" line slides into place once in 400 ms, nothing else moves
- Sections, in order:
  1. Today: desktop curve with table on the right, mobile table first, copy "High water 14:20"
  2. Week: seven ruled rows, same on both, copy "Next seven days"

## Decisions
- Memorable element: the tide curve runs edge to edge with the "now" line across it
- Do not use: wave illustrations, blue gradients, rounded cards, icons beside headings
- References and what to take from each: harbor almanac pages, dense but calm number columns

## Open items
- [ ] Assets needed: font files for the condensed sans
- [ ] Contrast not calculated for: muted text on the background
- [ ] Builder decides: hover style for table rows

## Must-pass checks
- [ ] Every color and size in the code comes from the values above
- [ ] Text contrast meets WCAG AA
- [ ] Today's high water is visible without scrolling at 375 px
- [ ] Visible keyboard focus, and reduced motion is respected
- [ ] Nothing from the "Do not use" list appears

## Files touched
- None yet. Build in: `src/routes/today`
````
