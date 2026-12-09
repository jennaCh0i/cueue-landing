# Cueue landing page

Every round, on cue. The public landing page for Cueue, built from the Figma frame **Cueue · P 01 · Landing page** (AI Studio Team 1 file, Week 12 page).

Plain HTML and CSS, with no build step. Vercel serves the folder as it is, and every push to `main` deploys.

## Files
- `index.html`: the page. The halftone C and the `cueue` wordmark are inline SVG symbols at the top.
- `styles.css`: colours and type tokens are in `:root` at the top. Cueue blue is `#579BFE`, lime is `#E3F09A`.
- `assets/`
  - `halftone.webp`: the blue halftone dot texture from the launch video.
  - `today.webp`: the Today screen, exported from Figma at 2x.
  - `cueue-film.mp4`: the launch film, which plays when someone clicks "Watch".
  - `zilla-slab-300.woff2`: self-hosted Zilla Slab Light (SIL Open Font License, see `zilla-slab-LICENSE.txt`).

## Run locally
```
python3 -m http.server 4173
```
Then open http://localhost:4173.

## Changing things
Change the frame in Figma first, then update the matching section here. Keep one branch per change and merge through a pull request.
