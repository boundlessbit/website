# ethics.click

Personal and professional site of an independent freelancer in cybersecurity:
ethical hacking, OSINT, digital forensics and operational security.

**Live:** https://ethics.click

The whole site is static - plain HTML, CSS and vanilla JavaScript. No build
step, no framework, no cookies, no tracking, no external requests. Deployable
as-is on GitHub Pages or any static host.

## Features

- **Fully static** - a strict CSP (`default-src 'none'`, all assets
  self-hosted) guarantees the site phones home to no one.
- **Bilingual (PT-PT / EN-US)** - every interface string and every blog post
  exists in both languages, toggled at runtime and persisted in `localStorage`.
- **Light / dark / auto theme** - follows the system preference by default,
  with an override stored locally.
- **Integrated blog** - all posts live in `index.html` as hidden sections,
  opened via URL hash (`index.html#post-opsec`). Keyboard navigation between
  posts with ←/→. The blog slider cards are rendered from a single `POSTS`
  array in `app.js`.
- **RSS feed** - `rss.xml` at the site root, one item per post.
- **Zero → Hero game** - a self-contained digital-hygiene quiz
  (`mr_robot.html`), 20 random questions per run across 5 difficulty levels,
  opened in a new tab from the play button.
- **Accessibility** - skip link, ARIA labels on all controls,
  `prefers-reduced-motion` respected in both CSS animations and JS effects.

## Project structure
  ├── index.html # entire site: landing page + all blog posts (hidden views) 
  ├── estilos.css # all styles, incl. theme, glitch effect and print styles 
  ├── app.js # i18n dictionary, blog slider, theme/lang logic, contact, photo FX 
  ├── mr_robot.html # "Zero → Hero" quiz game (self-contained) 
  ├── rss.xml # RSS 2.0 feed 
  ├── mr_robot_game.txt # source question bank (100 questions, answers included) 
  ├── perfil.webp # profile photo (light theme) 
  ├── perfil-dark.webp # profile photo (dark theme) 
  ├── perfil-inv.webp # inverted photo used by glitch layer 2 
  ├── signal-qr.png # Signal QR code shown in the desktop contact modal 
  └── imagens/logos/ # tool logos (12 SVGs, with letter-tile fallback)


`mr_robot_game.txt` is the plain-text master list of quiz questions with the
correct answers marked ✅ - it's the authoring copy behind `mr_robot.html`, so
beware spoilers if you plan to play the game first.


## Running locally
Any static file server works:

```bash
python3 -m http.server 8000
# → http://localhost:8000
