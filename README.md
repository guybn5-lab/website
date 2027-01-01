# Guy Szafman — website

A fast portfolio site in Hebrew and English, built with [Astro](https://astro.build).
There's no Wix, no database and no monthly CMS fee: the site is just files in this repo that build into a static website.

## Structure

| URL | Page |
| --- | --- |
| `/` | Detects the visitor's language and redirects to `/he/` or `/en/` |
| `/he/`, `/en/` | Home: intro, three chapters (Journalist, Producer, Consultant), and all projects with a filter by category (`/he/#journalism`, `#commercial`, `#knowledge-sharing`) |
| `/{lang}/work/{project}/` | A single project: cover, players, description, details, episodes, videos, social posts and a link to the next project. The Clock Heist and My First War close with a drawing |
| `/{lang}/work/consulting/` | Podcast consulting |
| `/{lang}/worth-stealing/` | Worth Stealing: podcasts, books, films and shows Guy recommends, each with the craft trick worth stealing. The menu link appears once there's at least one item |
| `/{lang}/about/` | Bio, drawn portrait, outlets and clients |
| `/{lang}/contact/` | Contact form |

The old category pages (`/he/journalism/` and so on) forward to the filtered list on the home page: see `public/_redirects`.

Every page has a language switch that keeps you on the same page in the other language.
Hebrew pages are fully right-to-left.

## The cable

One blue cable runs down every page, ripples into pictures as you scroll, and plugs into the button at the end.

- `src/scripts/cable.js` draws it: it finds the page's `.art` boxes, routes the cable between them and ends at the `.plugin` button.
- `src/scripts/pictures.js` holds the pictures. `<div class="art" data-p="clock">` shows the picture named `clock`.
- English pages are mirrored automatically. Visitors who prefer reduced motion get the whole drawing at once.
- After changing what's on the page (as the filters do), call `dispatchEvent(new Event('cable:rebuild'))`.

The styles are in `src/styles/global.css`. The drawn portrait is `public/images/portrait-drawn.webp`.

## Editing in the browser

The site has a built-in editor at **`/admin/`**, for example `https://guywithamic.com/admin/`.
It gives you forms for every project and for your bio, contact details, clients and page texts, and it lets you upload images.
Pressing **Save** commits the change to GitHub, and the host rebuilds the live site within a minute or two.
It's free: the editor is [Sveltia CMS](https://github.com/sveltia/sveltia-cms), an open-source script, and there's no server or account to pay for.

**Signing in (one time):**

1. On GitHub, open **Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token**.
2. Under *Repository access* choose **Only select repositories** → `guybn5-lab/website`.
   Under *Permissions → Repository permissions* set **Contents** to **Read and write**.
   Pick a long expiry and generate the token.
3. Open `/admin/`, choose **Sign In Using Access Token** and paste the token. The browser remembers it.

**While developing locally:** run `npm run dev`, open `http://localhost:4321/admin/` in Chrome or Edge, choose **Work with Local Repository** and select this folder.
Changes are written straight to the files, and you commit them yourself.

The editor's settings, including the fields on each form and the branch it saves to, are in `public/admin/config.yml`.
If the host builds from a branch other than `main`, change `branch` there.
The **Sign In with GitHub** button only works after you set up a small login service: to use it instead of a token, deploy [sveltia-cms-auth](https://github.com/sveltia/sveltia-cms-auth) (a free Cloudflare Worker) and add its URL as `base_url` under `backend`.

**Updating the editor:** its version is locked in `public/admin/index.html`, so it doesn't update by itself.
To move to a newer version, run this with the new number in place of `5.28.1`, then put the number in `src` and the printed code after `sha384-` in `integrity`:

```bash
npm pack @sveltia/cms@5.28.1 --silent | xargs -I{} tar -xzOf {} package/dist/sveltia-cms.js | openssl dgst -sha384 -binary | openssl base64 -A
```

It leaves a `.tgz` file behind, which you can delete.

## Editing content by hand

**Your details, bio and clients** → `src/data/site.json`. In the bio, write a link as `[words](/work/smalltech/)`.

**Projects** → one file per project in `src/content/projects/`.
Copy `_template.md.txt` to a new file such as `my-film.md`. The file name becomes the URL. Then fill in the fields.
Everything is optional except `category` and `title`.

- `category`: `journalism`, `commercial` or `knowledge-sharing`
- `format`: `podcast`, `podcast-series`, `daily-podcast`, `videocast`, `video`, `podcast-video`, `reporting` or `workshop`
- `award: true` adds "Award-winning"; `highlight` is a short line such as a chart position
- `order` sets the order (lower numbers come first).
- `video`: `provider: vimeo` or `youtube`, plus the `id` from the video's URL
  (`vimeo.com/123456789` → `"123456789"`, `youtube.com/watch?v=AbC123` → `AbC123`)
- `spotify`: `type: show` (or `episode`) plus the `id` from the Spotify link, to show a Spotify player
- `links`: buttons to listen or watch elsewhere (Apple Podcasts, the outlet's website and so on)
- `videos`: a list of extra YouTube/Vimeo videos shown as episodes
- `cover`: a square image (1200×1200) in `public/images/projects/`. If a YouTube video has no cover, its thumbnail is used automatically.
- `embeds`: share links shown as players or social tiles. For a Spotify episode with video, add `/video` to the end of the link.
- `postCovers`: your own square `image` for a social tile (`url` as in `embeds`). For posts whose Instagram picture is cut off or hard to read.
- `stills`: a list of images shown below the text

The projects were copied from the old Wix site. Several are missing years, roles and listening links, which you can add any time.

**Worth Stealing** → one file per recommendation in `src/content/picks/`, or *Worth stealing* in the editor.
Copy `_template.md.txt` to start. `type` is `podcast`, `book`, `screen` (film or series) or `other`; `why` is one or two sentences, and `steal` is the craft trick worth stealing.
This page is written in the first person; the About bio stays in the third person.

**Contact form** → messages are delivered by [Web3Forms](https://web3forms.com) (free), so your email address never appears on the site.
Go to web3forms.com, enter the address that should receive messages, and paste the access key you get by email into *Site settings → Contact* in the editor (or `formAccessKey` in `src/data/site.json`).

**Page text** (menu labels, headings, home page chapters, buttons, form topics) → `src/data/text.json`

### Image and video tips

- Covers: square JPG or WebP, 1200×1200, under about 300 KB.
- Full-length films stay on Vimeo or YouTube. The site only embeds them, and loads the player only when someone presses play.

## Running locally

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # outputs the static site to dist/
```

## Tests

```bash
npx playwright install chromium   # once
npm test                          # builds the site and checks every page, in under two minutes
```

The tests open every page in both languages on a desktop and a phone screen. They check that there are no script errors, broken internal links or missing images, that nothing is cut off at the side of the screen, and that the cable is drawn and reaches its button.
They're in `tests/site.spec.js`. New projects are covered automatically.
Other sites (Spotify, YouTube, Instagram) and sending the contact form aren't tested.

GitHub runs them on every pull request and every change to `main` (the **Actions** tab shows the results). A save from `/admin/` goes live even if they fail, so a failure there is an alert, not a block.

## Deploying (free)

Any static host works. The easiest options are:

**Cloudflare** (Workers & Pages) or **Netlify** → "Import from GitHub" → pick this repo →
set the build command to `npm run build` and the output directory to `dist`.
On Cloudflare's Workers setup, keep the deploy command `npx wrangler deploy`: `wrangler.jsonc` tells it to upload `dist/`.
Then add your domain (for example `guywithamic.com`) in the host's domain settings and point your DNS to it.
Every push to the main branch redeploys the site automatically.

Set the environment variable `SITE_URL` (for example `https://guywithamic.com`) so that canonical links and social-media previews use the right address.
If you host the site under a sub-path (for example GitHub Pages without a custom domain), also set `BASE_PATH=/website/`.
