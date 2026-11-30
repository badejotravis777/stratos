# Supabase setup

## Which file do I run?

| Your situation | Run, in this order |
|---|---|
| **Existing Stratos project** (the live one) | `seed/stratos_content.sql` only |
| Brand-new, empty Supabase project | `migrations/20261130000000_baseline_schema.sql`, then `migrations/20261105000000_create_waitlist.sql`, then `seed/stratos_content.sql` |

Run files in the SQL Editor: SQL Editor → New query → paste → Run.

If the live project ever stops responding, it has probably been paused (free
projects pause after about a week without activity): open it at
https://supabase.com/dashboard and click **Restore project**.

## 1. Load the professional tool library and 30-day plan

Run `seed/stratos_content.sql` in the SQL Editor. It is safe to run more than
once, and it:

- upgrades existing tools whose title matches a library tool, keeping their
  ids so usage history stays attached (e.g. "DM Conversion Scripts" →
  "DM & WhatsApp Sales Scripts", "Pitch Deck Template" → "Brand Pitch Kit"),
- adds every missing tool to each niche it applies to,
- writes the 30-day Fashion plan into `daily_tasks`, linked to its tools,
- leaves any other tools you created untouched.

The app already shows the library and plan even before you run this. Running
it keeps the database (and Stratos Guide's answers) in sync with the app.

The seed is generated from `src/content`. After editing tools there, run
`npm run seed:generate` and re-run the new file.

## 2. Store waitlist signups

Already done on the live project (the `waitlist` table exists). For a new
project, run `migrations/20261105000000_create_waitlist.sql`. Visitors can join the
waitlist but nobody can read the list from the browser. View signups under
Table Editor → `waitlist`.

## 3. Turn on Stratos Guide (the in-app chat)

The chat calls the `stratos-guide` Edge Function, which uses the Claude API.

```bash
supabase login
supabase link --project-ref <your-project-ref>
supabase secrets set ANTHROPIC_API_KEY=<your Anthropic API key>
supabase functions deploy stratos-guide
```

Get an API key from https://platform.claude.com. The function uses
`claude-opus-5-5` by default. To use a different model, set
`STRATOS_GUIDE_MODEL` with `supabase secrets set`.

Until these steps are done the app keeps working: signups fall back to the
EmailJS email, and Stratos Guide points people to WhatsApp.
