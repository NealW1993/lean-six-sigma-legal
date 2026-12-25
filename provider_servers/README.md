# Lean Six Sigma Toolbox provider server kits

These sources let an administrator host Personal Connection and Team Workspace
sync for the app. They are not a managed service or a guarantee of production
security. Keep a tested backup and validate authorization on a staging instance
before storing real work.

## Team permissions (updated November 5, 2026)

Team workspaces use team record protocol 2: each team item is stored on its
own, and the server checks its read, edit, delete and access-grant permissions
for every member before returning or changing it. Supabase does this in
database functions behind row-level security; the Firebase function and the
MySQL gateway share [`shared/item_authorization.ts`](shared/item_authorization.ts).
App versions that still send whole-workspace snapshots are refused with
"upgrade required" until they are updated.

A workspace that already holds team snapshots from an earlier version stops
syncing ("migration required") until an administrator reviews that data.
Supabase administrators can follow [Team database upgrade](supabase/TEAM_UPGRADE.md)
using the latest app's full SQL + RLS script. Firebase and MySQL legacy snapshot
recovery still require a separately reviewed procedure. Do not mark a workspace
migrated by hand or delete its snapshots to get past the check.

Test with two unrelated member identities before trusting a deployment with
restricted records. Permissions cannot recall copies a member has already
downloaded, exported or backed up.

Personal cloud backup and team membership remain separate provider grants. The current mobile app has no personal device pairing. Administrators of older deployments should review historical memberships and outstanding invitations and revoke any access they no longer intend to authorize.

## Choose a provider

- [Supabase](supabase/README.md): the app creates the tables with a one-time
  access token, or you run its complete SQL + RLS script. No separate gateway
  server is needed.
- [Firebase](firebase/README.md): Anonymous Auth plus an HTTPS Cloud Function,
  Firestore and private Cloud Storage. Deploy the function and both rule sets.
- [MySQL](mysql/README.md): Deno gateway and a private MySQL database, behind
  your HTTPS reverse proxy. Never expose port 3306 to app clients.
- [Custom HTTPS](custom/README.md): implement the [protocol](../provider_protocol/README.md)
  and its [OpenAPI contract](../provider_protocol/openapi.yaml).

Read the [provider setup guide](https://nealw1993.github.io/lean-six-sigma-legal/provider-setup.html)
for the app-side steps. Download this repository's ZIP or clone it, then work
inside the selected kit directory. Example configuration files contain only
placeholders. Generate your own values; never publish populated `.env`,
`.firebaserc`, service-account files, signing keys, or database dumps.

## Keep a server up to date

When an app update needs a change on the server, the app tells the server's
owner the first time it opens and keeps a reminder in Settings until the
server is updated. A Supabase database can be updated from the app. A Firebase
or MySQL server is redeployed from the current kit, as its README's
**Update a deployed server** describes. Servers report the kit revision they
run; the protocol's [Server updates](../provider_protocol/README.md#server-updates)
table lists each change.

## Before enabling cloud connections

1. Deploy the complete schema, authorization layer and private file storage.
2. Connect with the address and the public client key in Personal Connection or Team Workspaces. A team also needs the separate setup token of the server, which the app calls the setup secret, or for Supabase an access token.
3. Test personal backup and a verified restore of cloud files.
4. Test team member denial, role restrictions, invitation redemption, refresh-token rotation and member revocation with two unrelated team identities.
5. Test upgrades and backups in staging. Revocation cannot retrieve files already downloaded or instantly cancel every signed URL.

The app source, publisher entitlement backend, production secrets, and user
data are not included in this public kit. Dependency licenses remain those of
their respective authors. Publishing these reference files does not transfer
ownership of the app or its branding.
