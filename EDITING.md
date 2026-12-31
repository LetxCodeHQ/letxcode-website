# Changing the LetxCode website

Everything on the site comes from **`content/site.json`**.

1. On GitHub, open `content/site.json` and press the pencil (**Edit this file**).
2. Change the words between the quotation marks. Keep the quotation marks and commas.
3. Press **Commit changes** twice. Both sites rebuild in about a minute.

| Part | What it changes |
|---|---|
| `brand` | Name, the big headline (`tagline`), the introduction |
| `contact` | Email, phone, WhatsApp (number and the message it starts with), social links. Fill a link to show it; leave `""` to hide it. |
| `ledger` | "Problems we have already solved": add a new solved problem as one more `{ … }` block |
| `concepts` | Design concepts, each with its own page at `/work/<slug>/` and a strip on the home page. Pictures only: never put the Human UI Kit's files here |
| `services` | "What we build". `icon` is one of: app, school, tools, globe, shield, teach |
| `steps`, `promises` | "How we work" and "On every project" |
| `team` | Team members. Add a person by copying the block |
| `faq` | Questions and answers |

## Enquiries from the form

Every message from the form is kept in LetxCode's own database. Read and answer them on the **desk**: <https://join-letxcode.netlify.app/desk/>. Sign in with your LetxCode Engine Room username and password. You also get an email for each one. The join page and the desk live in the repository `Zilentzoul/Join-LetxCode`; `join_url` in `content/site.json` is where the **Join LetxCode** button goes.

## Your own domain

When you buy letxcode.com (or .com.gh), add it in Netlify under **Domain management**, then change `brand.url` here.

## The hand-drawn pictures

They are made when the site is built (`scripts/sketch.mjs`), so there is nothing to upload. To change one, change its name in `content/site.json` (`art` or `icon`). The names: box, brackets, book, board, camera, care, clock, globe, paper, pencil, school, screen, stall, and the wide ones ballots, registers, timetable. A name that doesn't exist stops the build and says so.

The app screens are in `src/assets/img/` as `<app>-laptop.webp` (1240 x 775) and `<app>-phone.webp` (540 x 1108). Replace a file with one of the same name and size to update it. A design concept has nine pictures, `<shot>-<screen>-light.webp`, `-dark.webp` and `-large.webp` (600 wide), and a share picture `<shot>-share.png` (1200 x 630).

## The pages for people who search

`solutions` in `content/site.json` holds one page for each app: `/school-management-software/`, `/school-timetable-software/` and `/online-school-elections/`. Say only what the app does today, and leave prices to the plans page. `search_key` tells Bing and other search engines that a "this page is new" message comes from us; leave it as it is.
