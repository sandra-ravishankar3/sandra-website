# Sandra Ravishankar

Personal site. Next.js 16, React 19, plain CSS.

## Put it online (GitHub + Vercel)

1. Create a new empty repository on GitHub.
2. Click "uploading an existing file" and drag in everything from this folder
   (the `src` and `public` folders plus the files next to them). Commit.
3. Go to vercel.com, choose "Add New Project", import the repository and press Deploy.
   Vercel detects Next.js on its own. No settings or environment variables are needed.

## Run it on your computer

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

## Where to edit

- Text for every page: `src/lib/content.ts`
- Styles and colors: `src/app/globals.css`
- Photos: `public/images/nature` (full size) and `public/images/thumbs` (small)
- Logos: `public/logos`
- Tab icon (SR): `src/app/icon.svg`

## Pages

- `/` home: name intro, statement, work cards, particle moon, zoom, contact prompt, wave footer
- `/experience` timeline, numbers and projects
- `/about` education, skills, honors and the AWS certification
- `/contact` email, LinkedIn, a form that opens your email app, and the ball pit

The site opens in dark mode on every visit. The sun and moon button in the bottom bar switches themes.
