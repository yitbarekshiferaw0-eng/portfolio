# Developer portfolio

Plain HTML, CSS and JavaScript. No build step, no libraries.

## Files
| File | What it holds |
|---|---|
| `js/config.js` | Name, location, email, Telegram, GitHub, form service |
| `js/projects.js` | Project cards and filter buttons |
| `index.html` | Page text: hero, services, skills, about, contact |
| `css/styles.css` | Design. Colors are at the top, under "Tokens" |
| `js/main.js` | Behavior (menu, animation, filters, form) |
| `assets/` | Favicon, social preview image, project images |
| `fonts/` | Self-hosted fonts and their licenses |

## Preview on your computer
    python3 -m http.server 8000
Then open http://localhost:8000

## Publish to GitHub with a live demo
    bash push.sh
This creates a public repository called `portfolio`, pushes the site and turns on GitHub Pages.
You need the GitHub CLI, signed in (`gh auth login`).

Live address: https://yitbarekshiferaw0-eng.github.io/portfolio/
(the first build can take a few minutes)

To publish later changes, run `bash push.sh` again.

## Still to add
1. GitHub links for each project in `js/projects.js` (they currently point to your profile).
2. `demoUrl` and `githubUrl` in `js/projects.js`, and screenshots in `assets/projects/`.
3. Optional: `formEndpoint` in `js/config.js` to receive form messages directly.
   Without it, the form prepares an email for the visitor to send.

If you change your name, repository name or host, also edit `index.html`
(title, meta tags, structured data) and replace `assets/og-image.png`.
