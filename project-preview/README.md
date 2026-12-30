# TOLF project homepage sketch

Review URL: https://vpn.tolf.is/project-preview/?lang=ru
Date: 2026-12-30.

This is a new, standalone review page. It does not replace or edit the current TOLF homepage or the VPN welcome prototype. It is not linked from the current homepage and uses noindex/nofollow. The page makes no API, analytics, account/session or provider requests. It has no forms, registration, installation or download actions. Only explicit clicks leave the sketch.

The project overview gives equal visibility to three components:

- VPN: access to needed sites/services, controlled routing via VPN/direct, gigabyte pricing without monthly subscription, non-expiring paid traffic, and the one-time 1 GB trial. It avoids the generic protected-tunnel wording and does not promise access to every website.
- Smart DNS: encrypted DNS queries, domain-processing rules, and personal device DNS, with DNS-path selection through repeated measurements. It explicitly does not replace a VPN and is included while paid VPN traffic remains.
- Configurator: creating VPN/DNS profiles from the user's own settings in the browser, free and without registration, for their own servers and chosen DNS providers.

Wording was checked against the existing public project Why TOLF page, Smart DNS homepage and configurator homepage. The header uses the established TOLF star/signature and familiar sticky gradient panels; the footer is compact and full-width. The two brand images are reused unchanged from `/welcome-preview/assets/`.

Navigation: the VPN button opens `/welcome-preview/`, the separately prepared VPN homepage sketch. Smart DNS and Configurator point to their current public sites. My account opens the existing TOLF sign-in form at `/welcome-preview/auth/` with a preview-only three-way method selector. The form redirects users who already have a session to their account. The return control takes guests back to this sketch. RU/EN/LV links keep the selected language. These destinations are not preloaded.

Validation: `node tests/project-preview/browser.cjs` with Playwright installed. Tests use local route fixtures for the sketch and existing brand assets, reject all other automatic requests, and cover all three components, nine benefits, accurate scope/conditions, service links, RU/EN/LV, desktop/iPad/mobile, laptop fit, dark mode and zero cookies/API traffic. No real account data is displayed.

Integration into tolf.is is a separate future decision after review; no production homepage redirect, navigation or source file is modified here.


## Identity refinement

The project name remains TOLF Network Suite. A larger typographic slogan, “Интернет по вашим правилам”, and the existing TOLF star establish a project identity above the service choices. EN/LV versions are translated. The star is the existing approved vector brand asset; no new generated artwork or third-party resources are used. The empty colored top accents on the cards were removed, leaving uniform borders. The duplicate VPN link was removed from the footer while the main VPN service action remains. These changes apply only to this sketch.
