# Lean Six Sigma Toolbox legal and provider setup

Public legal documents and provider setup resources for the Android app. You do not need collaborator access to read or download this repository.
Visitors cannot push changes to it; a fork or pull request is a separate copy
or proposed change, not permission to publish here.

**Release candidate status:** current reference providers check team item
permissions when the matching server is deployed. Supabase legacy workspaces
have an [administrator-reviewed upgrade](provider_servers/supabase/TEAM_UPGRADE.md);
Firebase/MySQL legacy recovery still needs a reviewed procedure. Release
validation is not complete. See [release status](RELEASE_STATUS.md) and
[October 21 UI previews](release-preview/2026-10-21/index.html).

## Provider setup

- [Supabase](provider_servers/supabase/README.md): app-supplied SQL + RLS;
  no separate gateway deployment.
- [Firebase](provider_servers/firebase/README.md): Cloud Function and rules.
- [MySQL](provider_servers/mysql/README.md): HTTPS gateway and private database.
- [Custom HTTPS](provider_servers/custom/README.md): implement the protocol.

Start with the [provider setup guide](https://nealw1993.github.io/lean-six-sigma-legal/provider-setup.html).

## Publish with GitHub Pages

1. Push these files to the repository's `main` branch.
2. Open **Settings > Pages** in GitHub.
3. Under **Build and deployment**, choose **Deploy from a branch**.
4. Select the `main` branch and `/ (root)`, then save.
5. Wait for the Pages deployment to finish.

Expected public URLs:

- `https://nealw1993.github.io/lean-six-sigma-legal/`
- `https://nealw1993.github.io/lean-six-sigma-legal/privacy.html`
- `https://nealw1993.github.io/lean-six-sigma-legal/terms.html`
- `https://nealw1993.github.io/lean-six-sigma-legal/privacy.html#account-deletion`

Pro Unlock is a one-time Google Play purchase. On a replacement Android phone, install the app using the original purchasing Google Play account, then open Settings > Pro Unlock > Restore. RevenueCat verifies the valid purchase and activates Pro without another payment or an app account. See the [purchase restoration guide](https://nealw1993.github.io/lean-six-sigma-legal/#restore-pro). Personal Connection cloud backups and Team Workspaces use independent provider authorization. The data-deletion URL provides an email request route for publisher-controlled data, including legacy recovery-account information.

Use the Privacy Policy URL in Google Play Console. Supply both document URLs
to Flutter release builds:

```powershell
flutter build appbundle --release `
  --dart-define=REVENUECAT_ANDROID_API_KEY=goog_YOUR_PUBLIC_KEY `
  --dart-define=PRIVACY_POLICY_URL=https://nealw1993.github.io/lean-six-sigma-legal/privacy.html `
  --dart-define=TERMS_OF_USE_URL=https://nealw1993.github.io/lean-six-sigma-legal/terms.html
```

The source pages are templates based on the app's documented behavior. Review
them whenever the app, its SDKs, connected services, or publisher details
change. Legal review is recommended before production publication.
