# Wilson Huang’s personal site

Engineering Notes lives at `/blog/`. GitHub Pages builds the site with Jekyll after a push to `al-folio`.

## Publish a note

1. Create `_posts/YYYY-MM-DD-short-title.md`. The filename supplies the publication date and the URL slug.
2. Add the front matter and write the body in Markdown. The `title` is required. The `description`, `tags`, `featured`, `thumbnail`, and `math` fields are optional.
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

Use standard Markdown images or the al-folio figure include.

```liquid
{% include figure.liquid path="assets/notes/short-title/diagram.webp" class="img-fluid rounded" zoomable=true %}
```

Use fenced code blocks with a language name for syntax highlighting. Set `lang: zh-CN` in a Chinese note so browsers and screen readers use the correct language. Omit `math` for posts without equations.

## Publish photographs

Add web-sized copies to `assets/photos/` on the `al-folio` branch. Keep the full-resolution originals in your own storage. List the images in `_data/photography.yml` in the order you want them to appear. Remove the initial `[]` before adding the first entry.

```yaml
- file: coast.webp
  alt: Low clouds over the coast
  width: 1200
  height: 800
```

Use the image’s pixel dimensions. The gallery puts each photo in the shortest available column and uses the same display copy in the viewer.

### Photography entrance

The reveal uses successive feathered openings to uncover the next layer and finally the gallery. The first entry in `layers` is the top layer. Each layer takes a CSS `background`, optional decorative `content` (text or a DOM node), `delay` and `duration` in milliseconds, and an `easing` name (`linear`, `easeOut`, or `easeInOut`) or a function.

| Preset                                                                     | Feather width | Organic strength | Running time |
| -------------------------------------------------------------------------- | ------------: | ---------------: | -----------: |
| [soft-halo](https://wilsonhhx.github.io/photography/?reveal=soft-halo)     |         42 px |             0.14 |     1,180 ms |
| [slow-layers](https://wilsonhhx.github.io/photography/?reveal=slow-layers) |         58 px |             0.20 |     1,690 ms |
| [soft-echo](https://wilsonhhx.github.io/photography/?reveal=soft-echo)     |         28 px |             0.08 |       950 ms |

Change `defaultPreset` in `assets/photo-reveal.js` to select the default. The preview URLs always start from the center when opened directly. Navigation from another page uses the click position, or the center of the link for keyboard activation.

```js
window.photographyReveal.play({
  preset: "slow-layers",
  origin: { x: 240, y: 90 },
  diffusion: 45,
  organicStrength: 0.16,
});
```

The `origin` is in viewport pixels. During an active reveal, another call to `play` smoothly steers the running layers toward the new origin. Preset and layer changes apply on the next run. Reduced motion shows the gallery immediately.
