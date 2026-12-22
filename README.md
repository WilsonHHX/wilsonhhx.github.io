# Wilson Huang’s personal site

Engineering Notes lives at `/engineering/notes/`. GitHub Pages builds the site with Jekyll after a push to `main`.

## Publish a note

1. Create `_posts/YYYY-MM-DD-short-title.md`. The filename supplies the publication date and the URL slug.
2. Add the front matter and write the body in Markdown. The `title` is required. The `description`, `tags`, `featured`, `thumbnail`, `thumbnail_alt`, and `math` fields are optional.
3. Put images in `assets/notes/short-title/`. Commit the Markdown and the images together.

```markdown
---
title: "My first engineering note"
description: "A short summary for the article list."
tags: [transmission, design]
featured: true
thumbnail: /assets/notes/short-title/diagram.webp
math: true
---

## Overview

Start writing here.

![Describe what the diagram shows](/assets/notes/short-title/diagram.webp)

$$
y = x^2
$$
```

Use standard Markdown images or use the figure include for a caption and a link to the full-size image.

```liquid
{% include note-figure.html path="/assets/notes/short-title/diagram.webp" alt="Describe what the diagram shows" caption="Caption text." %}
```

Use fenced code blocks with a language name for syntax highlighting. Set `lang: zh-CN` in a Chinese note so browsers and screen readers use the correct language. Omit `math` for posts without equations.
