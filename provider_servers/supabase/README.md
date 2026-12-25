# Supabase setup

Supabase is a supported provider for Personal Connection and Team Workspaces.
It does **not** need the Firebase Cloud Function or MySQL/Deno gateway from
the other folders. The app uses Supabase Auth, its database REST/RPC API,
PostgreSQL row-level security (RLS), and private Storage policies directly.

## Connect a project

1. Create a Supabase project for your work data. It is not the publisher
   entitlement project.
2. In the app, open **Settings > Personal Connection** for a second copy of
   your own work, or **Settings > Team Workspaces > New team workspace** for a
   permission-controlled team. Choose Supabase.
3. In Supabase, open the project and select **Connect**. Paste its **Project
   URL** and its publishable (`sb_publishable_...`) or legacy anon key into the
   app, which adds the table path itself. Never enter a `service_role` key,
   `sb_secret_...` key, or database password as the app's client key.
4. Create an access token (`sbp_...`) for this project with **Read and write**
   for **Database**, **Auth config** and **Project settings**, and paste it into
   the app. It is a separate privileged token, not the project client key. The
   app uses it once to allow anonymous sign-ins and to run its complete SQL +
   RLS script, which creates the tables, their policies and the private file
   storage. The app does not keep it. Delete it in Supabase afterwards.
5. Connect. The app signs the device in without an app account, email, or
   password, and sends the first copy. For a team, invite a teammate and verify
   changes between independent members, including a test file. Verify that
   unauthorized and removed identities cannot read or write.

## Set up the tables yourself

Personal Connection also works without an access token. A team needs the token
whenever its owner connects it, because the app records the owner with it.

Use the complete SQL + RLS script shown by your installed app. A generic SQL
snapshot here could drift from the app's schema and table names. This folder is
a setup guide, not a second copy of that script.

1. In Authentication > Sign In / Providers, enable **Allow anonymous sign-ins**.
2. In the app, tap **Set up the tables yourself** and copy the complete script.
   Open SQL Editor in the work-data project, not the publisher entitlement
   project. Do not run `provider_servers/mysql/schema.sql` in Supabase; it is
   MySQL SQL.
3. Check that you are in the intended project, then run the entire script.
   Resolve any SQL errors before continuing. Do not run only the table-creation
   part or disable RLS to bypass a setup error.
4. In Storage > Files > Buckets, use the bucket name specified by that script
   and keep **Public bucket off**. A name such as "Private Bucket" is only a
   name, not an access setting. Keep the script's restricted policies rather
   than adding an allow-everyone rule.
5. Connect in the app with the access token left empty.

Before upgrading an existing project, back up its data and private files and
review the latest in-app script on a staging project. Do not drop production
tables or disable their access policies just to make an upgrade pass.

## Update after an app update

When an app update changes a script, the app tells the database's owner the
first time it opens. **Update now** runs the latest script with a one-time
`sbp_...` access token that the app does not save; **Run it yourself** copies
the script for SQL Editor. Settings keeps a reminder until the database runs
the latest script. Each script installs a small function,
`six_sigma_team_kit_revision` or `six_sigma_personal_kit_revision`, that only
returns the script's revision so the app can tell.

The scripts replace functions and policies in place and keep existing
records. The current script checks an invitation issuer's membership
and authorization on redemption and withdraws unused invitations when a
member loses permission to invite or is removed. A workspace that still holds team snapshots from an earlier
version stops syncing with `TEAM_MIGRATION_REQUIRED` until an administrator
reviews that data. Follow [Team database upgrade](TEAM_UPGRADE.md). The full
script includes an administrator-only reviewed import; it does not run it
automatically. Do not mark the migration complete by hand or delete snapshots.

## Different from the publisher backend

The app publisher's Supabase project can mirror mobile Pro purchase status.
RevenueCat webhooks and publisher entitlement functions belong to
that separate service. Users do **not** deploy those functions into their
Personal Connection or Team Workspace database, and must not receive the
publisher's secrets. Your work-data database is not the publisher's license
database.

See the [full provider setup guide](https://nealw1993.github.io/lean-six-sigma-legal/provider-setup.html#supabase)
and [Supabase RLS documentation](https://supabase.com/docs/guides/database/postgres/row-level-security).
