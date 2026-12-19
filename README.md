# A4 Site

A static web app for Thai lesson notes: editable tables, voice recording,
Thai speech-to-text, and a topic search button.

## Files
- `index.html` - page layout
- `style.css` - colours, A4 layout, dark/light theme
- `js/` - scripts, loaded in this order: config, helpers, api, navigation, tables, transcripts, records, main
- `schema.sql` - run once in Supabase SQL Editor (only if using Supabase)

## Setup
1. (Optional) Create a Supabase project, run `schema.sql`, then set `SUPABASE_URL` and `SUPABASE_KEY` in `js/config.js`.
   Without this, data is saved in the browser only.
2. Deploy to GitHub Pages: Settings > Pages > Deploy from branch > `main` / root.

## Security
`schema.sql` gives anyone with the anon key read/write access. Use Supabase Auth
and stricter policies before making the site public.
