# SEO / GEO handoff

Written 2027-01-02 for a Claude session with no access to the earlier chats.
Checked against `main` at `5c4b16e` and the live site on that date.

**How to read this**

- **Live**: in `main` and seen on the live site.
- **Done, not deployed**: finished but not on the live site.
- **Discussed only**: talked about, nothing built.
- **Unverified**: reported by the owner, inferred, or not checkable from the repo or the public site.

This repository is **public**. Don't add keys, private contact details or business-sensitive notes to it, this file included.

## 1. Site, platform, hosting, deployment

| | |
| --- | --- |
| Site | https://guywithamic.com (`/he/` Hebrew, right-to-left; `/en/` English) |
| Owner | Guy Szafman in English, גיא בן נון in Hebrew: one person, two surnames |
| Goal | Visitors browse the work and get in touch about podcast consulting |
| Framework | Astro 7, static output, no server code. Content is Markdown and JSON in the repo |
| Hosting | Cloudflare Workers static assets (`wrangler.jsonc`) |
| Repo | `guybn5-lab/website`, default and live branch `main` |
| Editor | Sveltia CMS at `/admin/` (`public/admin/config.yml`). Each save commits straight to `main` |

**Deployment:** a push to `main` starts Cloudflare's "Workers Builds: website" check, which builds and publishes the site. In this work, changes appeared within about two minutes. GitHub Actions also runs the tests (`.github/workflows/test.yml`), but the README says a failure doesn't block a deploy.

- `claude/personal-website-redesign-ten1pc` **was** the live branch until about 2027-01-01. It no longer exists. Ignore older mentions of it.
- Pull `main` before editing, because the owner also edits through `/admin/`.
- The build needs `SITE_URL=https://guywithamic.com`; without it, canonical links and the sitemap use `https://example.com` (`astro.config.mjs`). The live URLs are right, so it's evidently set in Cloudflare. The Cloudflare dashboard itself is unverified.

```bash
npm ci
SITE_URL=https://guywithamic.com npm run build   # writes dist/
npm test                                         # build + Playwright, every page, desktop and phone
```

## 2. Work done

A build of `main` matched the live home and consulting pages (both languages), Hebrew About, English contact, sitemap, robots and Bing file byte for byte.

### Live

| Item | Where |
| --- | --- |
| Sitemap: 50 URLs (25 pages × 2 languages) with hreflang. Projects are added automatically; a new standalone page must be added to `paths` | `src/pages/sitemap.xml.ts` |
| robots.txt: everything allowed, points to the sitemap | `public/robots.txt` |
| Structured data on every `/he/` and `/en/` page: `Person` (with the other names as `alternateName`, and social profiles as `sameAs`) and `WebSite` | `src/lib/structured-data.ts`, output in `src/layouts/Base.astro` |
| `Service` structured data on the consulting page | same files, passed from `src/components/Consulting.astro` |
| Title, description, canonical, hreflang (`he`, `en`, `x-default` = English) and Open Graph tags | `src/layouts/Base.astro` |
| Home page search description | `searchDescription` in `src/data/site.json`; in `/admin/`: Site settings → Home page description (search results) |
| Optional search title per project (`seoTitle`), separate from the visible heading. Only consulting uses it | `src/content/projects/*.md`, `src/pages/[lang]/work/[slug].astro` |
| Consulting page: services, FAQ, linked experience, contact prompt | copy in `src/content/projects/consulting.md`, layout in `src/components/Consulting.astro` |
| Links to consulting: menu, home "Consultant" chapter, last paragraph of the bio, and the foot of commercial and knowledge-sharing projects | `src/components/Header.astro`, `src/data/text.json`, `src/data/site.json`, `src/pages/[lang]/work/[slug].astro` |
| Contact page whose form topics start with consulting options | `src/pages/[lang]/contact.astro`, `src/components/ContactForm.astro` |
| Old category pages redirect (301) to filters on the home page | `public/_redirects` |
| 404 pages return 404 and are `noindex`; `/admin/` is `noindex` | `src/components/NotFound.astro`, `public/admin/index.html` |
| Bing Webmaster Tools verification file. **Keep it**: Bing may check it again | `public/BingSiteAuth.xml` |

The contact page, redirects, `noindex` handling and current page designs came from a separate redesign (pull requests 9 and 11), not from the original SEO work.

### Done, not deployed

Nothing on the site. Only this file, if it isn't in `main` yet.

### Outside the repo (unverified, reported by the owner)

- Google Search Console is set up, the sitemap submitted and URL inspection done. No Google verification file or tag is in the repo, so the verification method is unknown.
- Bing: the file is live, but whether the owner finished verification and submitted the sitemap is unknown.

### Discussed only

- Testimonials on the consulting page
- LinkedIn headline with "podcast consultant" and a link to the consulting page
- Links from past clients, shows and credits
- One or two useful guides, for example "How to start a podcast in a school"
- `data-nosnippet` on parts of the home page if Google keeps choosing messy text

## 3. Decisions and why

**Target searches.** No keyword-volume research was done; these are judgement calls.
1. The owner's names, in all versions. Most consulting leads were expected to hear the name first and then look it up.
2. Specific consulting searches, such as "ייעוץ פודקאסטים", "ייעוץ פודקאסט לארגונים" and "podcast consultant". Broad podcast terms are not a target.

**Languages.** Hebrew and English are equal, each with its own URL and copy. Change both together. `x-default` is English.

**Positioning.**
- Audience wording is "חברות, עמותות ומוסדות חינוך" / "companies, non-profits and educational institutions". The owner chose it over "ארגונים" and "אנשי חינוך".
- Teaching is described as "ככלי הוראה" / "a teaching tool".
- Production is "an option", not a promise. The owner might take it on, and doesn't want to commit or to lose a sale.
- No public price. The page offers a free **15-minute** intro call, then a quote, so a number doesn't put off or mislead different sizes of client.
- Remote work isn't mentioned; the owner considers it irrelevant.

**Voice (owner's rule).** The About bio is in the third person. Anything said directly to visitors is in the first person. Project and category copy has no narrator.

**Crawlers.** All are allowed, including AI ones, because being found and cited is the point. On 2027-01-02, requests using the names GPTBot, OAI-SearchBot, ClaudeBot, PerplexityBot, bingbot and Googlebot all got the full page. Those were imitations, so how Cloudflare treats the real bots is unverified.

**GEO.** Treated as normal SEO plus clear facts about who the owner is, and mentions on other sites. Google says its AI features need no special optimisation: https://developers.google.com/search/docs/appearance/ai-features

## 4. Tried or considered, and rejected

| Idea | Outcome |
| --- | --- |
| A starting price in the FAQ | Drafted, then removed before publishing. Don't add prices without asking |
| A 20-minute intro call | The owner changed it to 15 |
| FAQ line "I've made podcasts in both languages" | The owner replaced it with a joke about French. Keep it |
| "Consulting" / "ייעוץ" as the page's search title | Replaced: it didn't mention podcasts |
| A regular SEO blog and "GEO hacks" | Advised against: effort with little return for a niche service |
| `llms.txt` | Not added (the URL returns 404) |
| `FAQPage` structured data | Left out; not discussed with the owner |
| Newsletter or "follow me" prompts, a talks/media section, a "latest" feed | The owner declined these in December 2026. Don't propose them unless the owner raises them |

## 5. Open issues and next steps

**Worth doing in the code**
1. **"Consultant" is missing from the main signals.** `roles` and `tagline` in `src/data/site.json` say producer, journalist and documentarian. They feed the home page title and the `Person` data (`jobTitle`, `description`). Suggest wording to the owner first.
2. **No preview image** (`og:image`) on the home, contact and Worth Stealing pages, so shared links show no picture. `Base.astro` accepts an `image`.
3. **Consulting is described differently in two places.** The home "Consultant" chapter (`src/data/text.json`) says "from individuals to corporations"; the consulting page names companies, non-profits, creators and education. It's the owner's call whether to align them.
4. **The bare address `/`** redirects with JavaScript and has no canonical or structured data. Google may list it as "not indexed"; that's harmless while `/he/` and `/en/` are indexed.

**Needs the owner**
1. **Google's old snippet.** On 2027-01-01 the owner saw text from the earlier home page in Google. The live description was already correct. They were advised to request indexing for `/he/` and `/en/`; whether that happened or worked is unverified. If messy text remains after Google revisits, consider `data-nosnippet`.
2. Collect two or three testimonials, then add them to the consulting page. Never invent any.
3. Update LinkedIn and ask for links from past clients.
4. Around late January 2027, review the Search Console Performance report and adjust wording to real searches.
5. Send a test message through the contact form. Delivery is unverified, and the tests don't cover it.

**Unknown**
- Whether `www.guywithamic.com` redirects to the main address (this environment blocked it).
- Current rankings, indexing status and AI citations. One early web search didn't find the site, but the tool wasn't Google and covered US results only.
- Analytics: none in the repo. Whether Cloudflare's own analytics are on is unverified.

## 6. Claude files, skills, agents and scripts

- **In the repo:** no `CLAUDE.md`, `AGENTS.md`, `.claude/` folder, `.mcp.json`, skills, agents or SEO scripts. `README.md` is the main guide.
- **Related automation:** `tests/site.spec.js` checks for script errors, broken internal links, missing images and layout problems. It does **not** check titles, descriptions, structured data or the sitemap. `src/scripts/` holds only page animations.
- **Outside the repo:** the owner's Claude Code memory for this repository holds notes on goals, site voice and the redesign. Another Claude may not be able to read them; the SEO-relevant parts are in this file.

**Quick check after a change**

```bash
curl -s https://guywithamic.com/he/work/consulting/ | grep -oE '<title>[^<]*|name="description"[^>]*|"@type":"[A-Za-z]+"'
curl -s https://guywithamic.com/sitemap.xml | grep -c '<loc>'   # 50 on 2027-01-02
```
