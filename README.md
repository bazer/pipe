# Pipe Markup Language

Pipe is an experimental markup language for people who work on the same
document in a text editor and a visual editor. The goal is to make every
Pipe feature editable in both views and keep Git diffs local to the edit.
Opening and saving a file without edits should leave every byte intact.

```text
h1|Kvällstur till fyren

Vi samlas vid [a:url("/karta")|södra kajen] klockan 18.00.
Överfarten tar tjugo minuter.
Ta med en [b|varm tröja] och en ficklampa.
```

This example shows the proposed syntax. Work on the TypeScript prototype
paused during a parser rewrite in 2019. The current build fails type checking.

## Project revival

The design notes are in Swedish.

- Start with the [vision and roadmap](PLAN.md) for what full WYSIWYG
  support means in Pipe and how to test it.
- Try the [proposed syntax](docs/SYNTAX.md) for paragraphs, headings,
  links and formatting by hand.
- Compare two independent edits to the same paragraph and their
  expected merge result in the [editing examples](docs/exempel/).
- Read the [technical overview](docs/OVERSIKT.md) to follow the parser
  rewrite and run an example from the earlier prototype.
