# Release status: December 20, 2026

This page is not a store release announcement or a security certification.

## Android release

Pro Unlock is a one-time Google Play purchase. Customers changing Android
phones can [restore their purchase](index.html#restore-pro) with the original
Google Play account through Settings > Pro Unlock > Restore. RevenueCat handles
verification and restoration.

## Team permissions

Current reference-provider source implements team record protocol 2. Each
team item is stored on its own, and the provider checks its read, edit, delete
and access-grant permissions for each member before returning or changing it:
Supabase in database functions behind row-level security, Firebase in its Admin
Function, and MySQL in its gateway. App builds that still send whole-workspace
snapshots are refused until they are updated. These protections require a
matching, deployed server; publishing source does not update a running service.

A workspace that already holds team snapshots from an earlier version stops
syncing until an administrator reviews that data. The latest app's Supabase
SQL includes an administrator-only reviewed import, documented in
[Team database upgrade](provider_servers/supabase/TEAM_UPGRADE.md).
Firebase and MySQL legacy snapshot recovery still require separately reviewed
procedures. Do not mark a workspace migrated by hand or delete its snapshots
to bypass the check. New workspaces are unaffected.

Before trusting a deployment with restricted records, test it with two
unrelated member identities using the [provider setup](provider-setup.html)
checklist. Permissions cannot recall copies a member has already downloaded,
exported or backed up.

The mobile app retains private cloud backups and Team Workspaces. Database administrators should review historical personal-vault memberships and invitations from earlier releases.

## December 20 server update reminders

Servers now report which kit revision they run. The Firebase and MySQL
gateways return `kit_revision` from `capabilities`, and the app's Supabase
scripts install a function that returns the script's revision and reads no
data. From the next app version, when an app update needs a newer kit, the app
asks the server's owner once to update it. A Supabase database can be updated
from the app with a one-time account token that the app does not save; the
[Firebase](provider_servers/firebase/README.md#update-a-deployed-server) and
[MySQL](provider_servers/mysql/README.md#update-a-deployed-server) READMEs now
have update steps. The [Server updates](provider_protocol/README.md#server-updates)
table lists each change; revision 1 is the December 19 invitation fix.

A server deployed from the December 19 kits has that fix but does not report
its revision. Its owner can select **Check again** and then **Mark as
updated** in the app, or redeploy the current kit. The API is otherwise
unchanged.

On December 20 the 16 Firebase emulator security tests, the disposable MySQL
integration test, and the app's Supabase scripts on PostgreSQL 16 passed
against this source.

## December 20 Firebase dependency update

The Firebase kit's lockfile now uses patched versions of `fast-xml-parser`,
`glob`, `minimatch`, `semver` and `websocket-driver`, which had new security
advisories, along with eight related packages. All of them are indirect
dependencies; the function's code, its declared dependencies, its API and its
kit revision are unchanged, so the app does not ask owners to update. To use
the patched packages in a running function, redeploy it with the
[update steps](provider_servers/firebase/README.md#update-a-deployed-server).

On December 20 a clean `npm ci`, `npm run check`, `npm run build` and
`npm audit` reported no known vulnerabilities, and the 16 emulator security
tests passed.

## December 19 invitation fix

The Firebase and MySQL kits now check an invitation's issuer again when it is
redeemed, and withdraw a member's unused invitations when that member is
removed or loses permission to invite. Earlier kits still accepted those
invitations, so a removed member who had invite permission could rejoin with an
invitation created beforehand. Rebuild and redeploy the
[Firebase function](provider_servers/firebase/README.md) or
[MySQL gateway](provider_servers/mysql/README.md) to apply the fix; the API and
database schema are unchanged. The app's current Supabase SQL + RLS script
includes the same checks; run it again after updating the app.

On December 19 the 15 Firebase Auth/Firestore emulator security tests and the
disposable MySQL integration test passed against this source.

## Changes since September 23

- Server-side item permissions for team workspaces on Supabase, Firebase and
  MySQL.
- The Firebase and MySQL kits remove members and withdraw invitations, so
  paired-device revocation also works there.
- MySQL databases created from the September 16 kit upgrade with
  [`upgrade.sql`](provider_servers/mysql/upgrade.sql).
- Supabase owners run the app's latest SQL + RLS script again after each app
  update.

## Documentation and previews

- [Privacy policy](privacy.html) and [terms](terms.html) reflect the mobile-only release, without personal device pairing or publisher account sign-in.
- [Data-deletion requests](privacy.html#account-deletion) are handled by email.
- [Provider setup](provider-setup.html) covers current backup and team providers.
- [Historical October 21 UI preview](release-preview/2026-10-21/index.html) is a dated record of the previous release.
- [Historical September preview](release-preview/2026-09-23/README.md) is a dated record.

## October 21 verification

The app repository's final Flutter run passed 2,958 tests with 33 opt-in cases
skipped; analysis reported no issues. Separate runs passed 25 real PostgreSQL
authorization cases, 28 shared TypeScript permission tests, and the disposable
MySQL HTTP/database integration. Firebase builds on Node 22 and its production
dependency audit reports no known vulnerabilities after dependency patches.
The shared authorization fix prevents a member from unpinning an owner's
topic and avoids treating JSON property order as an access-grant change.

These results do not certify a hosted deployment or authorize store release.
At that checkpoint, Firebase adversarial deployment/emulator testing, reviewed
legacy migration, signed-client upgrade/revocation tests and production store
configuration remained release gates. Android debug ARM64 16 KB alignment checks passed.
The final signed Android AAB still needs hardware and store validation.

Documentation now distinguishes credential encryption from work-data
encryption (the app does not add end-to-end encryption to work records), notes
signed attachment URL expiry, and clarifies that uninstalling does not erase
remote copies. The setup guide identifies the correct Supabase work-data
project, private bucket setting, and Firebase Blaze billing prerequisite.

## Subsequent historical verification

The October 22 app audit records 31 isolated PostgreSQL cases, 14 Firebase
Auth/Firestore emulator cases, and 28 shared permission tests passing. Supabase
reviewed legacy import is now documented above. Hosted deployment verification,
signed-client cross-provider upgrade/revocation, and Firebase/MySQL legacy
recovery remain outstanding; earlier local results are not hosted certification.

Earlier development included account and Windows purchasing workflows. Those
historical backend tests covered device/account identities, ownership binding,
token validation, deletion verification, and database permissions. The current
public release targets Android and verifies Pro Unlock through Google Play and
RevenueCat. Real-device purchase, refund, and restoration testing remains a
production release gate.

The November 5 local Flutter run passed **3,240 tests**, with **39 skipped**
under their existing opt-in conditions, and analysis reported no issues.
Publisher function tests passed **52 cases**; a separate disposable PostgreSQL
run passed **19 steps across two tests** for account and purchase ownership.
The published legal pages passed **64 browser checks** across widths, themes
and text scaling. This evidence does not replace the production checks above.

Public provider source is a reference kit, not a hosted production deployment.
Publishing documentation or preview images does not deploy a database migration,
update installed apps, upload a store binary, or alter an existing store listing.
Store submissions need signed-build hardware testing, correct publisher identity,
reviewer access and publisher review of privacy disclosures.
