# Supabase setup

## 0. Bring the database back online (do this first)

The live app at stratoshqapp.netlify.app talks to the Supabase project
`kehsowiihxsociuwccst`. As of 30 Nov 2026 that project's address no longer
resolves, so **nobody can sign up or log in**. Free Supabase projects pause
after about a week without activity.

1. Sign in at https://supabase.com/dashboard and open the Stratos project.
2. If it says **Paused**, click **Restore project** and wait a few minutes.
3. If the project is gone, create a new one, then:
   - run `migrations/20261130000000_baseline_schema.sql` (full schema),
   - put the new project URL and anon key in `REACT_APP_SUPABASE_URL` and
     `REACT_APP_SUPABASE_ANON_KEY` (in `.env`, or in Netlify → Site settings →
     Environment variables), and redeploy.

Upgrade to a paid plan, or use the project regularly, to stop it pausing again.

## 1. Load the professional tool library and 30-day plan

Run `seed/stratos_content.sql` in the SQL Editor (SQL Editor → New query →
paste → Run). It is safe to run more than once, and it:

- upgrades existing tools whose title matches a library tool, keeping their
  ids so usage history stays attached (e.g. "Pitch Deck" → "Brand Pitch Kit"),
- adds every missing tool to each niche it applies to,
- writes the 30-day Fashion plan into `daily_tasks`, linked to its tools,
- leaves any other tools you created untouched.

The app already shows the library and plan even before you run this. Running
it keeps the database (and Stratos Guide's answers) in sync with the app.

The seed is generated from `src/content`. After editing tools there, run
`npm run seed:generate` and re-run the new file.

## 2. Store waitlist signups

Run `migrations/20261105000000_create_waitlist.sql`. Visitors can join the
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
