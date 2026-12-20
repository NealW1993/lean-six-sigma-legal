# Supabase setup

Supabase is a supported provider for Personal Connection and Team Workspaces.
It does **not** need the Firebase Cloud Function or MySQL/Deno gateway from
the other folders. The app uses Supabase Auth, its database REST/RPC API,
PostgreSQL row-level security (RLS), and private Storage policies directly.

## Get the correct SQL

Use the complete SQL + RLS script shown by your installed app for the selected
connection scope. A generic SQL snapshot here could drift from the app's
schema, table names and owner-setup requirements. This folder is a setup guide,
not a second copy of those scripts.

1. Create a Supabase project. Use the one-time `sbp_` setup token in the app to configure device authentication automatically. For manual setup, enable **Allow anonymous sign-ins** in project Authentication. The app obtains an authenticated installation identity without an app account, email, or password.
2. In the app, open **Settings > Personal Connection** for your optional cloud
   backup, or **Settings > Team Workspaces** for a permission-controlled team.
   Choose Supabase and open that connection's provider setup / SQL + RLS action.
3. Copy the **complete initial SQL + RLS** script for that scope. Open SQL
   Editor in the work-data project, not the publisher entitlement project.
   Do not run `provider_servers/mysql/schema.sql` in Supabase; it is MySQL SQL.
4. Check that you are in the intended project, then run the entire script.
   Resolve any SQL errors before continuing. Do not run only the table-creation
   part or disable RLS to bypass a setup error.
   In Storage > Files > Buckets, use the bucket name specified by that script
   and keep **Public bucket off**. A name such as "Private Bucket" is only a
   name, not an access setting. Keep the script's restricted policies rather
   than adding an allow-everyone rule.
5. Enter the Project URL / table endpoint shown by the app and a publishable
   (`sb_publishable_...`) or legacy anon key. Never enter a `service_role` key,
   `sb_secret_...` key, or database password as the app's client key.
6. Complete owner setup and **Test connection**. Follow the selected scope's
   instructions for the optional `sbp_...` setup token; it is a separate
   privileged account token, not the project client key. Revoke it after setup.
7. Only after setup succeeds, enable sync. For a team, create an invitation
   and verify changes between independent members, including a test file.
   Verify that unauthorized and revoked identities cannot read or write.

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
