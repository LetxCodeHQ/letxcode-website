# LetxCode

**Software for the problems you are tired of solving by hand.**

LetxCode is a software team in Accra, Ghana. We build web apps, school systems, business tools and websites, test them with the people who use them, and keep them running on hosting our clients can afford.

- Website: <https://letxcode.netlify.app> (copy: <https://letxcode.pages.dev>)
- Start a project: the form on the website, WhatsApp **059 486 0601**, or call **050 258 6308**

## What we run

| | |
|---|---|
| [Sankofa Schools](https://sankofa-schools.netlify.app) | A school's registers, marks, report cards, quizzes and lessons in one place |
| [VoxPulse](https://fka-voxpulse.netlify.app/about.html) | Online school elections, counted live and never traced |
| [TimeMaster](https://fka-tmaster.netlify.app/about.html) | School timetables built in minutes, on every phone |
| [LetxCode Apps](https://github.com/Zilentzoul/freeman-apps) | One Windows app to install, update and remove our apps |

## This repository

The website: one content file (`content/site.json`), one build script, no framework. Netlify and Cloudflare Pages build it from `main` with `node scripts/build.mjs` into `dist/`. To change the words, services, team or contact details, see [EDITING.md](EDITING.md). `npm run check` checks every page before publishing.
