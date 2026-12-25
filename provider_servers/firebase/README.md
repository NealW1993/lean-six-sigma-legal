# Firebase sync provider

This HTTPS Cloud Function implements Lean Six Sigma Sync Protocol v1. App
clients authenticate through Firebase Anonymous Authentication; all Firestore
and Storage access is denied to client SDKs and mediated by the function. It
checks every team item's permissions on the server with the module in
`../shared`, so keep that folder beside this kit: the build includes it.

## Deploy

1. Create/select a Firebase project and enable **Authentication > Sign-in
   method > Anonymous**.
   Deploying Cloud Functions and using Cloud Storage requires the Blaze
   pay-as-you-go plan and a linked billing account. Review quotas and set
   billing alerts; alerts are not a spending cap. See the official
   [Functions setup](https://firebase.google.com/docs/functions/get-started)
   and [Storage billing requirements](https://firebase.google.com/docs/storage/faqs-storage-changes-announced-sept-2024).
2. Create Firestore and Cloud Storage in the Firebase console.
3. Install Node.js 22 and Firebase CLI, then run `firebase login`.
4. Copy `.firebaserc.example` to `.firebaserc` and replace the project id.
5. From `functions`, run `npm ci` and `npm run check`. Deploying builds
   the function first.
6. Use the Firebase **Web API key** from Project settings > General for
   `SIX_SIGMA_CLIENT_KEY`. Generate a separate random value of at least 32 bytes
   for `SIX_SIGMA_SETUP_TOKEN`. Enter each value at its CLI prompt, then deploy
   from the `firebase` kit directory (not its `functions` directory):

```powershell
firebase functions:secrets:set SIX_SIGMA_CLIENT_KEY
firebase functions:secrets:set SIX_SIGMA_SETUP_TOKEN
firebase deploy --only functions,firestore:rules,storage
```

7. In the app choose **Firebase**. Paste the deployed `sixSigmaApi` URL as the
   **Function URL** and the Firebase Web API key from Project settings > General
   as the **Web API key**. To create a team, also enter `SIX_SIGMA_SETUP_TOKEN`
   as the **Setup secret**.

Set `SIX_SIGMA_CLIENT_KEY` to the same Firebase Web API key entered in the app.
That key identifies the client but is not authorization; the verified Firebase
ID token and server-side membership checks authorize every data operation.

Attachment links are object- and method-scoped bearer URLs that expire after
five minutes. Treat a copied link as sensitive until it expires. Revoking a
device blocks it from obtaining another URL but cannot cancel a URL that was
already issued by Cloud Storage.

Never put a service-account JSON file, private key, or Admin SDK credential in
the Flutter build. Cloud Functions obtains its service identity from Firebase.

## Update a deployed server

When an app update needs a newer kit, the app tells the server's owner the
first time it opens and keeps a reminder in Settings until the server is
updated. To update:

1. Back up Firestore and Storage.
2. Replace this kit's files with the current ones from this repository. Keep
   your `.firebaserc`; the secrets stay in Firebase.
3. From `functions`, run `npm ci` and `npm run check`.
4. From the `firebase` kit directory, run
   `firebase deploy --only functions,firestore:rules,storage`.
5. In the app, select **Check again**. The function reports the kit revision
   it runs, and the reminder clears when it is current.

## Before enabling cloud connections

1. In Settings > Personal Connection, connect and test personal backup.
2. For collaboration, create a Team Workspace. Its owner enters the setup token, which the app calls the setup secret. The public Web API key alone must never authorize data access.
3. Test invitations, permissions and member removal with unrelated team identities.

For an existing deployment, back up Firestore and Storage before upgrading.
The current gateway checks the invitation issuer's authorization when an
invitation is redeemed. Revoking invitation permission or membership invalidates
that member's previously issued unused invitations.
Deploy the function and both rule sets together, then repeat these checks in
staging. `npm run check` checks types; it does not prove deployed authorization.
A workspace that already holds team snapshots answers `migration_required`
until an administrator has reviewed that data. A reviewed migration procedure
is not published yet; do not set `record_protocol` by hand or delete snapshots
to get past the check.

## Local security regression tests

With Node.js 22, Java 21 or newer, and Firebase CLI 15.34.1 installed, build
the function from `functions` using `npm ci` and `npm run build`. Then from
this kit directory run, replacing the CLI path with your installed package's
`lib/bin/firebase.js` path:

```powershell
node run_security_tests.cjs --cli-path "C:\path\to\firebase-tools\lib\bin\firebase.js"
```

The launcher passes only required runtime environment variables to the CLI,
uses a temporary configuration directory, and fixes the target to a local
`demo-` project. Do not bypass it in a shell containing credentials: Firebase
debug logging can otherwise record inherited environment variables. In
particular, never pass `DEBUG`, app passwords, API keys or service-account
credentials into the CLI test process.

The test refuses non-demo projects, non-loopback emulator hosts and service
account credential files. It uses synthetic identities and the actual HTTPS
handler against Auth and Firestore emulators, including the deployed deny-all
Firestore rules. No login or cloud project is needed. Keep the `demo-` prefix;
do not substitute your live project ID. Ports 19899, 19880, 19800 and 19801
must be available. The CLI shuts the emulators down on completion.

Coverage includes all seven restricted item families, read-only membership,
forged permissions/ownership, stale revisions, direct Firestore access denial,
legacy snapshot quarantine, private-file URL denial, one-time invitations,
paired principals, member revocation and disabled Auth users. These tests do
not validate production token signing, Cloud Functions IAM, Storage byte
transfer, previously issued signed URLs, or a signed mobile client.
Those still need staging/deployed verification.

## Dependency security maintenance

The lockfile includes the November 6, 2026 request-parser security updates.
The scoped `google-gax > rimraf` override pins `rimraf` 6.1.4 to remove its
older vulnerable glob/minimatch dependencies. Rimraf 6 requires Node 20 or
newer, compatible with this provider's Node 22 runtime; its named-export API
is retained. No Google API client major version is overridden. Revisit this
pin when the upstream Google client updates its cleanup dependency.

After dependency changes, use a clean `npm ci`, run `npm run check`,
`npm run build`, `npm audit --audit-level=moderate`, and the emulator tests
above before deploying. An audit with no known advisories is not proof that
the gateway or its hosted configuration has no vulnerabilities.
