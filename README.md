# BDY Company Web

BDY Company Web is the official single-page website for **BDY Software Company**. It introduces the company, presents its services and work, and gives visitors ways to explore projects and get in touch.

The site is a static front-end project. Its homepage is `index.html` in the project root. There is no public deployment URL configured yet; after publishing with GitHub Pages, the site will be available at `https://<owner>.github.io/<repository-name>/`.

## What the site includes

- A responsive landing page with an animated video hero.
- A one-time ASCII-style intro animation based on the BDY logo video. Visitors can skip it, and it is bypassed when reduced motion is enabled.
- Sections for services, projects, the company process, partners, social links, and contact information.
- A live public-repository list and repository statistics loaded from the GitHub REST API. Results are cached in the visitor's browser for 10 minutes; GitHub's unauthenticated API rate limits apply.
- An interactive terminal with company information and visual commands, including a Matrix-style effect.
- A pointer-reactive ASCII eye and a pixelated fluid effect in the contact section, powered by Anime.js and Three.js.
- Responsive layouts and support for the browser's reduced-motion preference.

The Instagram section links to the company's profile; it does not fetch or embed a live Instagram feed.

## Technologies

- HTML, CSS, and vanilla JavaScript
- [Anime.js](https://animejs.com/) for interface animations
- [Three.js](https://threejs.org/) for the WebGL fluid effect

There is no build step or application server. A local HTTP server is required because the site loads JavaScript modules and media files.

## Project structure

```text
index.html       Main page and page content
css/style.css    Site theme, layout, and responsive styles
js/main.js       Site initialization, GitHub data, and shared utilities
js/animations.js Anime.js interactions and ASCII eye
js/terminal.js   Interactive terminal commands
js/three-fluid.js Three.js contact-section effect
resim/           Logos and image assets
video/           Hero and other video assets
assets/          Additional site assets
```

## Run locally

From the project root:

```bash
python -m http.server 8137
```

Then open <http://localhost:8137> in a browser. On Windows, `py -m http.server 8137` can be used if the `python` command is unavailable.

## Configuration

Edit the `CONFIG` object near the top of `js/main.js` to change the GitHub or Instagram account, hide repositories, or adjust the number of repository cards:

```js
githubUser: 'wvwt9I0Jgh',
instagramUser: 'bdysoftwareco',
hideRepos: ['wvwt9I0Jgh', 'aaaa', 'aaaaaaaaa', 'gelcek'],
maxRepos: 9,
```

Theme colors and typography are defined by the CSS custom properties at the top of `css/style.css`.

## Publish with GitHub Pages

1. Push the project to a GitHub repository.
2. In the repository, open **Settings → Pages**.
3. Choose **Deploy from a branch**, select the `main` branch and `/ (root)`, and save.
4. GitHub Pages will provide the published URL in the Pages settings.

Anime.js and Three.js are served from the `vendor/` folder (copied from `node_modules/`), because hosts such as Vercel do not publish `node_modules/`. After updating the packages with npm, copy the new files into `vendor/` again:

- `node_modules/animejs/dist/bundles/anime.umd.min.js` → `vendor/animejs/`
- `node_modules/three/build/three.module.js` and `three.core.js` → `vendor/three/`
