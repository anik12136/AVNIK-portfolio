# AVNIK-portfolio

Portfolio site for AVNIK Solution: ad content, video editing and landing pages. Dhaka, Bangladesh.

Live: https://avnik-solution.vercel.app

## Run locally

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # output in dist/
```

## Where to edit

- `src/i18n.js`: all site text, English and Bangla
- `src/config.js`: WhatsApp number and work cards (thumbnails, videos)
- `public/video/`: hero intro video (720p desktop, 540p mobile, poster)
- `public/team/`: team photos (swap the `src` in `index.html`)

Built with Vite, GSAP (ScrollTrigger) and Lenis.
