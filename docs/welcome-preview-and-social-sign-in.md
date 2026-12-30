# TOLF welcome page preview and social sign-in plan

**Current decision, 2026-12-30:** Google and Apple sign-in are cancelled. All public sign-in and registration forms expose only username/password, Passkey and Telegram. Their buttons, planned labels, provider dialogs and unused strings/styles were removed from the welcome preview in RU/EN/LV. The historical design and integration proposals below are retained for reference and do not authorize deployment. The isolated Google implementation remains unpublished and disabled. A scan of the current TOLF homepage, VPN, Smart DNS and Configurator sources found no other Google/Apple authentication controls. Payment methods and platform/client help are unaffected.

Date: 2026-12-30. Preview: https://vpn.tolf.is/welcome-preview/?lang=ru

## Homepage previews and the shared account form

The separate project and VPN previews link to `/welcome-preview/auth/`. GitHub Pages builds this route from the existing `auth/index.html` through `welcome-auth-preview.html`. The usual account scripts, styles and sign-in handlers are used. In the previews, sign-in and registration each have a three-way selector with their own Telegram link. The registration screen also offers existing users a direct Telegram sign-in above the fields, preserving the chosen setup path. Recovery and the public account forms are unchanged. The return link remembers the originating preview and language.

The VPN preview checks the session status with `GET /me`. A signed-in user can continue to quick or manual setup. Guests can sign in or start the standard registration flow. The Telegram shortcut opens the existing browser confirmation page. The preview no longer simulates accounts or stores credentials. Submitting the account form has the same effect as on the live site.

Run `node tests/welcome-preview/browser.cjs` and `node tests/welcome-preview/signin.cjs` with Playwright for isolated browser checks. The tests intercept network traffic, including sign-in requests.

## Historical proposals

## Proposed account behaviour

- A first verified Google/Apple sign-in can create a TOLF account; a previously linked identity opens the same account.
- Existing users can link another identity in their account after a fresh authentication. Linking keeps the account number, paid balance, trial state, devices, profiles and routing settings. It grants no additional trial package.
- Do not silently link accounts by matching email addresses. Provider subjects, private relay emails and email changes make email unsuitable as the account key.
- If a provider identity is new, offer a clear choice between creating a new account and signing into an existing TOLF account to link it. Do not create the new account until the user confirms.
- Passkey, password and Telegram remain available. Unlinking the last usable sign-in method must be prevented.
- Store provider, issuer and stable provider subject with the existing TOLF user ID. Enforce uniqueness for `(provider, issuer, subject)` and one identity per provider per TOLF account unless multiple are deliberately supported later. Never store provider passwords.

## Google

Required account setup: a project controlled by SIA Tolf in Google Cloud, consent/branding configuration, a Web OAuth client, approved site domains and an exact HTTPS callback URL. Proposed callback: `https://api.tolf.is/auth/google/callback` (not active in this preview). Keep the client secret on the London backend. Confirm ownership and existing project availability before creating new provider resources.

Use Google Identity Services / OpenID Connect with an established backend library. Request only the identity scopes actually needed; email and display-name collection should be optional to the product, not the account key. Production publication of the consent configuration must be checked before release.

Official documentation:
- https://developers.google.com/identity/openid-connect/openid-connect
- https://developers.google.com/identity/oauth2/web/guides/get-google-api-clientid

## Apple

Apple's documented website setup requires a Services ID associated with an existing primary Apple platform App ID that has Sign in with Apple enabled. A standalone web client needs this association; a Services ID by itself is insufficient. Verify the organisation's Apple Developer membership and whether a suitable primary App ID exists. This prerequisite must be resolved before promising an activation date. The documentation does not establish that publishing a native TOLF app in the App Store is required; do not assume that requirement or promise it can be bypassed.

Configure the website domain and exact HTTPS return URL, Team ID, Services ID, Key ID and a Sign in with Apple private key. Proposed callback: `https://api.tolf.is/auth/apple/callback` (not active). Keep the `.p8` key in the backend's protected credential store, outside GitHub, frontend files, browser storage and logs. Plan key/token rotation and provider account-change handling.

An Apple account identifier is the account key. If email is requested, private relay addresses must work and must not trigger automatic account merging. Name/email can be returned only on initial consent, so later logins must not depend on receiving them again.

Official documentation:
- https://developer.apple.com/help/account/capabilities/configure-sign-in-with-apple-for-the-web/
- https://developer.apple.com/help/account/capabilities/create-a-sign-in-with-apple-private-key/

## Backend integration to implement after interface review

1. Add provider capability discovery and sign-in/link transaction endpoints. Show active provider buttons only when their production configuration is complete.
2. Use short-lived, single-use state and nonce values bound to browser, provider, operation (login/link), and the explicitly selected quick/manual route. Allow only known internal destinations. Account linking additionally binds to the authenticated TOLF account and recent authentication.
3. Exchange codes and validate provider tokens using maintained libraries and trusted provider discovery/keys: signature, issuer, audience, expiry and nonce. Reject replay, wrong providers, wrong audience and expired transactions. Never treat a decoded token as proof of sign-in.
4. Account for Apple's cross-site `form_post` callback: a dedicated short-lived Secure/HttpOnly/SameSite=None transaction cookie may be needed. Do not relax the main session cookie or remove existing CSRF checks from unrelated endpoints.
5. Create or link identities transactionally, issue the existing TOLF session and preserve the selected setup route. Provider codes/tokens do not go into URLs, localStorage or logs. Store refresh tokens only if an identified feature needs them.
6. Extend the existing registration event and origin method allow-lists/check constraints with `google` and `apple` through a reviewed database migration. Record the original browser initiation address, rather than a provider callback server address. Preserve existing notification deduplication and trial issuance.
7. Update account settings and privacy text for the actual provider data collected. Account deletion must remove links and perform applicable provider revocation. Keep payment records under the existing retention process.

Acceptance checks: first registration, repeated login to the same account, linking without duplicate balance/trial, conflicting links, cancellation, invalid/replayed state and tokens, Apple relay/returning users, deletion/unlinking, unavailable providers, Safari/iPhone/iPad and Google/Apple redirects from Russia. The preview does not exercise provider connectivity or claim it has been tested.

## Validation for this preview

`node tests/welcome-preview/browser.cjs` with Playwright installed. Tests use local route fixtures and deny unexpected network requests. Desktop/tablet/mobile layouts, translation, local dialogs, focus, keyboard dismissal, route persistence and honest planned-provider states are checked. Production publication should verify the served HTML/CSS/JS against the committed preview, and verify that the homepage blob is unchanged.


## Interface revision 2

Restores the existing public homepage header and footer: original TOLF star and approved “Tolf is freedom” asset, language controls, sign-in/sign-up controls, pink gradients, sticky top/bottom positioning and the mobile footer menu. Sign-in controls still show local preview dialogs; no live account/session scripts were added.

Uses the original navy #0c3f85 for quick setup. The two setup cards have equal heights, and their outer top/bottom edges align with the sign-in card; the separate heading above the right-hand cards was removed. Three prominent benefits use headings of at least 20 px and body text of at least 16 px: gigabyte pricing, no balance expiry, and a one-time 1 GB trial. Benefits are concise, high-contrast and translated into RU/EN/LV. The main production homepage is unchanged.


## Interface revision 3

The guest header now contains only TOLF, the approved signature and language controls; sign-in/registration are in the left card. The redundant “Why TOLF?” eyebrow and introductory instruction were removed. The main message is “VPN без подписки и лишних переключений.” The primary navy card now says “Попробовать бесплатно”, with a quick-setup description and the 1 GB/no-card trial note. The manual path remains alongside it.

The preview remains local and non-transactional. The trial is a proposed quick-setup entry point, not an actual new allocation. Google/Apple are still visibly planned. Benefit body text stays at least 16 px and headings at least 20 px. Compact spacing and concise descriptions make the page fit a standard laptop viewport. Tests assert the entire document fits 1366×768 and 1280×720 in all three languages, including after route selection, without hiding overflow; the footer must not cover the cards. Narrow screens and large browser zoom can naturally scroll.


## Interface revision 4: account screens

Removed the trailing period from the homepage heading in RU/EN/LV. Both setup choices now open the account-creation screen immediately, retaining `path=quick` or `path=manual`; there is no intervening step-summary dialog. Users can switch to sign-in for an existing account without losing that route. The account screen shows the password option by default and Passkey/Telegram alternatives; Google/Apple remain disabled and marked planned.

The account fields are deliberately read-only and empty, with an explicit prototype notice. Advancing the prototype only changes the local preview URL and screen state. It creates no real accounts, sessions, trials, credentials, profiles or installations. No external/API requests or browser credential storage were added.

`?state=member` is an explicitly labelled demonstration of an active session, not a check of the actual visitor's session. It shows My VPN, a balance placeholder (no invented amount), account/payment links and a Connect action in place of Try it free. The sign-in card, free-trial marketing and registration prompts are hidden. Already-signed-in demo users go directly to the chosen setup screen. Real integration must detect the existing TOLF session and load the actual account balance before making these decisions; a registration in the past without a current session should lead to sign-in, not another registration.

Review URLs:
- `/welcome-preview/?lang=ru&screen=signup&path=quick`
- `/welcome-preview/?lang=ru&screen=signup&path=manual`
- `/welcome-preview/?lang=ru&state=member`


## Interface revision 5: footer and account field wording

The preview footer now spans the viewport and uses the short VPN label. Wide screens keep all navigation links in one row with a compact height; smaller screens retain an accessible menu. Account fields describe a proposed minimum of four Latin letters/digits for the username, with case-insensitive comparison, and an 8–16-character case-sensitive Latin-letter/digit password. The separate username/password hints and field attributes agree; fields remain read-only and no real validation or registration requests run here.

The agreement beside the checkbox is an actual link, opening the existing EN/LV legal document in a separate tab without changing the consent checkbox or discarding the form state. Russian UI uses the existing Latvian agreement, matching the current legal routing, and the link title names its language. No new legal document or translation was created.

Production diagnostic check: the existing server already converts usernames to lowercase and preserves password case. Its new-registration username rule is still 8–16, and it currently accepts underscore/dot/hyphen in usernames and a broader password character set. This prototype does not change production authentication. Integration must explicitly reconcile the proposed minimum/character rules with server and actual auth UI, preserve access for existing credentials, and use one canonical username for uniqueness checks. No change to production login/password storage or algorithms was made.


## Telegram handoff refinement, 2026-12-30

The preview's Telegram sign-in and signup selection now shows a local SVG QR, an explicit Open Telegram link and concise RU/EN/LV instructions. Both targets use the existing production bot `tolfVPNbot`: signup uses `?start=site` (bot menu and Quick VPN setup), returning login uses `?start=login`. The wording follows the bot's actual menu labels. The page explains that the bot supplies a personal link to open the website; it does not claim that scanning the QR signs in the original browser automatically.

This is a handoff to the current live bot, not a new browser-pairing protocol. No identity/token/polling/session APIs were added to the prototype. The simulated account-submit action is hidden and guarded for Telegram, avoiding a false signed-in state. The agreement link remains readable; actual Telegram account creation and acceptance occur in the bot. The existing production auth pages and bot/backend were not changed.
