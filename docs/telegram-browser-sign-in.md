# Telegram sign-in in the requesting browser

The website now opens `/telegram/connect/` in the same tab for Telegram sign-in and signup. The page creates a five-minute request, displays a locally generated QR code and a six-digit comparison code, and polls while visible. On a phone or tablet, open Telegram, approve in the TOLF bot, and return to the original browser tab. On another device, scan the QR code and approve there. No account link needs opening in Telegram's webview.

The bot displays the matching code and, for new identities, the agreement and an explicit account-creation confirmation. Approval alone creates no account. The initiating browser completes registration and exchanges the approval for the existing one-use Telegram web grant. Existing redemption and recovery-code confirmation issue the normal browser session. Existing accounts, balances and trial allocations are reused.

A random HttpOnly, Secure, host-only, SameSite=Strict cookie binds the request to its browser. The QR contains only the public challenge. Private bridge authentication, Telegram sender checks, origin checks, expiry, cancellation, fixed redirect destinations and rate limits apply. Raw browser cookies and account grants are never sent to the bot or an external QR service. The browser IP is recorded for new registrations through the existing admin provenance mechanism.

`mode=signup|signin`, `lang=ru|en|lv`, and `next=account|quick|manual|billing` select the screen and fixed post-login destination. New-account trial intent is passed with `purpose=trial`; approved registrations retain the existing registration event/outbox flow. Password and Passkey flows are unchanged. The production `/auth/` form and separate `/welcome-preview/` use the new flow. The project homepage is unchanged.

Verification: browser tests cover readable/decodable dynamic QR, original-tab polling, denial, expiry and retry, language, destinations, and the recovery gate before the session. Private server tests cover browser binding, cross-account rejection, transaction rollback, expiry, rate limits, private bridge integration and existing bot behavior. iOS app switching still needs a real-device confirmation; automated browser tests use the API fixture, and server integration uses an isolated database.

QR encoder: vendored `qrcode-generator` 1.4.4, MIT, with upstream and package integrity recorded under `telegram/connect/vendor/`.
