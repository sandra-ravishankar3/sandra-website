<div align="center">

# Sandra Ravishankar

Personal website for Sandra Ravishankar, computer science and AI at Duke.

Built with Next.js, React and plain CSS. Hosted on Vercel.

</div>

---

## Overview

A scroll-driven portfolio with a dark, editorial look. It covers her work at Visa, research at Duke, teaching, Nobias Therapeutics and Pyrovue, with nature photography throughout.

| Page | What is on it |
| :-- | :-- |
| **Home** `/` | Animated name intro, scroll statement with logos, stacked work cards, particle moon, photo zoom, contact prompt, wave footer |
| **Experience** `/experience` | Timeline with company logos, key numbers, projects |
| **About** `/about` | Education, coursework, skills, honors, AWS certification, languages |
| **Contact** `/contact` | Ball pit header with email, links, message form, curved marquee |

---

## Highlights

- **Particle moon.** About 22,000 points drawn with WebGL. It moves through its phases as you scroll and tilts with the cursor.
- **Liquid glass bar.** The bottom navigation bends the page behind it and switches between light and dark to stay readable.
- **Scroll scenes.** Pinned sections, word-by-word reveals, stacking cards and a circle zoom into a full-screen photo.
- **Interactive pieces.** Name intro, wave footer, letter glitch, grid distortion, ball pit and curved marquee, all from React Bits.
- **Light and dark.** Opens in dark mode every visit. The sun and moon button switches themes.
- **Responsive.** Works on phones, tablets, short laptop screens and large displays.

---

## Deploy

**With GitHub and Vercel**

1. Create a new repository on GitHub.
2. Upload everything in this folder. Upload `public` on its own as a second step, since GitHub takes about 100 files at a time.
3. On [vercel.com](https://vercel.com), choose **Add New**, then **Project**, import the repository and press **Deploy**.

No settings, keys or environment variables are needed. Every change committed to GitHub redeploys the site.

**From a computer**

```bash
npx vercel --prod
```

---

## Run locally

Requires [Node.js](https://nodejs.org) 20 or newer.

```bash
npm install
npm run dev
```

Open [localhost:3000](http://localhost:3000).

| Command | Does |
| :-- | :-- |
| `npm run dev` | Starts the local preview |
| `npm run build` | Builds the production site |
| `npm run start` | Serves the production build |
| `npm run typecheck` | Checks the TypeScript |

---

## Editing

Almost everything lives in two files.

| To change | Edit |
| :-- | :-- |
| Any text, job, project, skill or link | `src/lib/content.ts` |
| Colors, sizes, spacing | `src/app/globals.css` |
| Photos | `public/images/nature` (full size) and `public/images/thumbs` (small) |
| Logos | `public/logos` |
| Browser tab icon | `src/app/icon.svg` |

To swap a photo, add a `.jpg` to both image folders with the same name, then use that name in `content.ts`.

---

## Project structure

```
src/
├── app/
│   ├── page.tsx              Home
│   ├── experience/page.tsx   Experience
│   ├── about/page.tsx        About
│   ├── contact/page.tsx      Contact
│   ├── layout.tsx            Font, theme, smooth scroll, bottom bar
│   ├── globals.css           All styles
│   └── icon.svg              SR favicon
├── components/
│   ├── home/                 Home page sections
│   ├── bits/                 React Bits components
│   ├── Dock.tsx              Liquid glass navigation
│   ├── Moon.tsx              Particle moon
│   └── ...                   Shared pieces
└── lib/
    └── content.ts            All site text
public/
├── images/                   Nature photography
└── logos/                    Visa, Duke, AWS, Microsoft
```

---

## Contact form

The site has no server, so the form opens the visitor's email app with their message already written to Sandra. They press Send and it arrives in her inbox. Her email address is also shown on the page with a copy button.

---

## Built with

| | |
| :-- | :-- |
| Framework | [Next.js 16](https://nextjs.org) and [React 19](https://react.dev) |
| Font | [Inter Tight](https://fonts.google.com/specimen/Inter+Tight) |
| Smooth scroll | [Lenis](https://github.com/darkroomengineering/lenis) |
| Glass bar | [liquid-glass-react](https://github.com/rdev/liquid-glass-react) |
| Effects | [React Bits](https://reactbits.dev) |
| Hosting | [Vercel](https://vercel.com) |

Layout inspired by [petesena.com](https://petesena.com).

<div align="center">

---

© 2026 Sandra Ravishankar · [LinkedIn](https://www.linkedin.com/in/sandra-ravishankar) · [Email](mailto:sandra.ravishankar@gmail.com)

</div>
