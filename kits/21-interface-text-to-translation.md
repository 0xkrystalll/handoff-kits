# Interface text to translation

Claude Opus 5.6 pulls the text out of the code and adds context. GPT-6.3 Astra translates it.

## When to use this handoff

- Your product gets a second language, and the text is still inside the code.
- Earlier translations were wrong because nobody knew where a word appeared.
- You need placeholders, plurals, and length limits to survive the translation.

Have a native speaker read the result before release.

## Prompt for the first model

For Claude Opus 5.6, in the project folder.

```text
Prepare [app or folder] for translation from [source language] to [target languages]. Another model will translate and will not see the app.

1. Move visible text into the project's translation files. Use the existing i18n setup, or propose one and wait for my answer.
2. Do not build sentences from pieces. Turn each into one complete entry with placeholders.
3. Give every entry context: screen, element type, who says it to whom, and what happens after a click.
4. Note the space available for short elements, and check plurals, dates, numbers, and currencies.
5. List texts that must not be translated.
6. Make sure the app looks and behaves the same in the source language.

Fill in the template below as HANDOFF.md, and name the file to translate.

[paste the handoff file template]
```

## Handoff file template

````markdown
# HANDOFF: translate [app] into [language]

From: Claude Opus 5.6 (preparation)
To: GPT-6.3 Astra (translation)
Date: [YYYY-MM-DD]
Source file: `[path]`, [n] entries

## Done
- Text moved out of the code: [folders]
- Context for entries that need it:

| Key | Source text | Where and what it does | Max. length |
|---|---|---|---|
| `[key]` | "[text]" | [context] | [characters, or none] |

## Decisions
- Form of address: [formal or informal]
- Glossary: [term] is always [translation]
- Do not translate: [names, codes]
- Placeholder format: `[example]`

## Open items
- [ ] Ambiguous: `[key]`: [question]
- [ ] Not moved yet: [emails, PDFs, error messages from the server]

## Must-pass checks
- [ ] Every key exists in both languages, with none added
- [ ] Placeholders are identical in number and name
- [ ] All plural forms of the target language are present
- [ ] No text is cut off in the app

## Files touched
- `[source file]`: new or changed
- `[components]`: text replaced with keys
````

## Prompt for the second model

For GPT-6.3 Astra. Attach HANDOFF.md and the source file.

```text
Start by reading HANDOFF.md in full. Translate the source file into the target language.

1. Read all entries before translating the first one, so that terms stay consistent.
2. Translate the meaning in its context, not word by word. A button should read like a button in that language.
3. Follow the glossary and the form of address without exception.
4. Keep keys, placeholders, and markup unchanged. Move a placeholder within the sentence where grammar needs it.
5. Add the plural forms the target language requires.
6. If a text does not fit its maximum length, offer the best short version and mark it.
7. Do not guess at ambiguous entries. Give both readings and ask.

Return the complete file in the same format. After it, list new glossary terms, shortened texts, and questions.
```

## Filled-in example

A fictional project, shortened.

````markdown
# HANDOFF: translate Bikeshed Rental into German

From: Claude Opus 5.6 (preparation)
To: GPT-6.3 Astra (translation)
Date: 2026-10-14
Source file: `locales/en.json`, 186 entries

## Done
- Text moved out of the code: `src/booking`, `src/account`
- Context for entries that need it:

| Key | Source text | Where and what it does | Max. length |
|---|---|---|---|
| `book.cta` | "Book" | button, a verb, confirms the rental | 12 |
| `nav.book` | "Guidebook" | menu, opens the route guide | 14 |
| `cart.bikes` | "{count} bikes" | summary line, needs a singular | none |

## Decisions
- Form of address: informal "du"
- Glossary: "rental" is always "Miete", "helmet" is always "Helm"
- Do not translate: "Bikeshed", station names
- Placeholder format: `{count}`

## Open items
- [ ] Ambiguous: `status.open`: a station that is open, or an unpaid bill?
- [ ] Not moved yet: the confirmation email

## Must-pass checks
- [ ] Every key exists in both languages, with none added
- [ ] Placeholders are identical in number and name
- [ ] All plural forms of the target language are present
- [ ] No text is cut off in the app

## Files touched
- `locales/en.json`: new
- `src/booking`, `src/account`: text replaced with keys
````
