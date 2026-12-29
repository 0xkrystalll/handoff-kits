# Mockup to code

GPT-6.3 Astra reads a mockup and writes a build spec. Claude Opus 5.6 builds the screen from it.

## When to use this handoff

- You have a finished design as an image, but no design file with values.
- The screen has states the image does not show, and you want them listed before coding.
- You already have components that should be reused.

How it differs from "UI direction to build": there the look is still open. Here it is fixed, and the job is to match it.

## Prompt for the first model

For GPT-6.3 Astra. Attach the mockup in the highest resolution you have.

```text
Turn the attached mockup into a build spec for a model that may not see the image.

Context
- Screen and purpose: [what it is for]
- Image size and scale: [for example 2880 px wide, 2x]
- Existing components we can reuse: [list, or "none"]

1. Describe the layout from the outside in: page, regions, then elements. Give sizes and gaps in CSS pixels, after correcting for scale.
2. Mark every value you read from the image as "measured" or "estimated". Do not present an estimate as exact.
3. Transcribe all text exactly, including capitalization.
4. List repeated elements once, as a component with its variants.
5. List what the mockup does not show: hover, focus, loading, empty, error, long text, and small screens. Suggest a behavior for each and mark it "proposed".

Fill in the template below and return it as HANDOFF.md.

[paste the handoff file template]
```

## Handoff file template

````markdown
# HANDOFF: build [screen] from a mockup

From: GPT-6.3 Astra (spec)
To: Claude Opus 5.6 (build)
Date: [YYYY-MM-DD]
Mockup: [file name, size, scale]

## Done
- Layout: [regions, widths, gaps]
- Colors: [role: hex, measured or estimated]
- Type: [role: size, weight, line height, measured or estimated]
- Components:
  - [name]: [parts, variants, where it is used]
- Text, exact: [list]

## Decisions
- Reuse: [existing component] for [element]
- Where the mockup is inconsistent: [what we follow]

## Open items
- [ ] Proposed, needs a yes: [state or behavior not in the mockup]
- [ ] Missing asset: [icon, photo, font]

## Must-pass checks
- [ ] Side by side with the mockup at [width] px, nothing is visibly off
- [ ] All text matches the list above
- [ ] The layout holds at 375 px and with text twice as long
- [ ] Every interactive element has hover, focus, and disabled states

## Files touched
- None yet. Build in: `[path]`
````

## Prompt for the second model

For Claude Opus 5.6. Attach the mockup too, if you can.

```text
Start by reading HANDOFF.md in full. Build the screen it describes. If the mockup image is attached, it wins over any value marked "estimated".

Then:
1. Ask me about the items marked "Proposed" in one message, with your recommendation for each.
2. Check the components listed for reuse. Tell me if one does not fit, before you write a new one.
3. Build the structure first, then spacing and type, then color and states.
4. Take a screenshot at the mockup's width, compare it region by region, and list the differences you see. Fix them and compare again.
5. Do not improve the design. If something looks like a mistake, ask.
6. Run the must-pass checks and update HANDOFF.md.
```

## Filled-in example

A fictional project, shortened.

````markdown
# HANDOFF: build the pricing screen from a mockup

From: GPT-6.3 Astra (spec)
To: Claude Opus 5.6 (build)
Date: 2026-02-03
Mockup: pricing-final.png, 2880 x 1800, 2x

## Done
- Layout: 1120 px column (measured), two plans side by side, 32 px gap (measured)
- Colors: background #FBFAF7 (measured), button #1F4B3F (measured), border #E3DFD5 (estimated)
- Type: heading 44/600 (measured), body 17/400 (estimated)
- Components:
  - PlanCard: name, price, feature list, button. Variants: default, highlighted
- Text, exact: "Pay for the seats you use", "Start with Studio", "Talk to us"

## Decisions
- Reuse: `Button` for both actions
- Where the mockup is inconsistent: the left card is 2 px taller, we make both equal

## Open items
- [ ] Proposed, needs a yes: on phones, the highlighted plan comes first
- [ ] Missing asset: check mark icon

## Must-pass checks
- [ ] Side by side with the mockup at 1440 px, nothing is visibly off
- [ ] All text matches the list above
- [ ] The layout holds at 375 px and with text twice as long
- [ ] Every interactive element has hover, focus, and disabled states

## Files touched
- None yet. Build in: `src/pages/pricing`
````
