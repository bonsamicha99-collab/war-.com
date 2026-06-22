# warĒ Social

A Vite + React + Tailwind social media demo app.

## What is included

- Sign in / create account demo flow
- Required Terms & Conditions agreement before account creation
- Profiles, posts, likes, comments, follows, messages, bookmarks, analytics, moderation tools
- Local browser storage demo data
- Production build output in `dist/`
- Cleaned dark mode styling across the app
- Hidden Gems now opens low-engagement discovery posts instead of random trending posts
- Analytics empty states and top-post sorting cleaned up

## Run locally

```bash
npm install
npm run dev
```

## Build for production

```bash
npm run build
```

## Publish on Vercel

1. Upload this project to GitHub.
2. Import the GitHub repo into Vercel.
3. Use these settings:
   - Framework Preset: Vite
   - Build Command: `npm run build`
   - Output Directory: `dist`
4. Deploy.

## Important note

This is publishable as a front-end demo. It uses browser `localStorage`, so accounts and posts are stored only on the current device/browser. For a real public social media website, connect Supabase or another backend for secure authentication, database storage, file uploads, and server-side moderation.

## Legal note

The Terms & Conditions text is a starter template only and is not legal advice. Have an attorney review your Terms, Privacy Policy, and community guidelines before a public launch.
