# Changing the LextCode website

Everything on the site comes from **`content/site.json`**.

1. On GitHub, open `content/site.json` and press the pencil (**Edit this file**).
2. Change the words between the quotation marks. Keep the quotation marks and commas.
3. Press **Commit changes** twice. Both sites rebuild in about a minute.

| Part | What it changes |
|---|---|
| `brand` | Name, the big headline (`tagline`), the introduction |
| `contact` | Email, phone, WhatsApp (number and the message it starts with), social links. Fill a link to show it; leave `""` to hide it. |
| `ledger` | "Problems we have already solved": add a new solved problem as one more `{ … }` block |
| `services` | "What we build". `icon` is one of: app, school, tools, globe, shield, teach |
| `steps`, `promises` | "How we work" and "On every project" |
| `team` | Team members. Add a person by copying the block |
| `faq` | Questions and answers |

## Enquiries from the form

Every **Start a project** message is kept in Netlify: Projects → lextcode → **Forms** → *project*. Netlify also emails each one to the address set under Project configuration → Notifications → Emails.

## Your own domain

When you buy lextcode.com (or .com.gh), add it in Netlify under **Domain management**, then change `brand.url` here.
