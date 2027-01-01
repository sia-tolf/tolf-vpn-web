# Shadowrocket site routing

The My VPN form at `/my-vpn/?mode=manual&client=shadowrocket` creates a configuration locally or
requests a single-use import link. Both include a single RULE-SET reference to
[US.list](https://files.tolf.is/SR/US.list). Shadowrocket fetches the list separately.
Profiles with the old inline snapshot require a one-time reimport. Subsequent
changes at this URL apply when the client refreshes its rule set.
The old preview and editor URLs only redirect here.

## Routing in Global Routing → Config

The four independent checkboxes start unchecked. A checked category goes
directly to the destination. Each unchecked category has its own route.

| Site category | Match | Unchecked route |
| --- | --- | --- |
| Russia | .ru, .su, .рф and RU-1, RU-2 and RU-3 | Moscow, then Saint Petersburg on failure |
| Latvia | .lv | Riga |
| US | TOLF US.list (including .gov and .mil) and GeoIP US | New York |
| All other sites | FINAL, including unknown IP locations | Riga |

Preserve the local and tolf.is bypasses, TOLF DNS via Riga, and the two
personal rule slots. Match US.list before RU and LV domains, then check
GeoIP US, then FINAL. In particular, .lv always has an explicit route.
US.list and GeoIP US always use the same policy. There is no global rule
for .us, .bank, .insurance, Google, BBC, or Zoom. The Russian lists include
some shared hosts such as storage.googleapis.com.

Only active legacy RU and LV choices carry over. Preferences stay in this
browser per account. A changed selection requires a new file or import
link and a new import. Preferences contain no passwords.

The device and account import links use routingVersion 2 and a
directCountries array with any subset of RU, LV, US, OTHER. Deploy the API
first. Pages without a version retain the old keepCountries semantics.

## Rule sources

The four reviewed files in lists/ contain one ASCII domain per line.
US-1 covers banks and insurance, US-2 shopping and delivery, US-3 news
and television and US-4 other services. These are selected service domains.
Review global operators, aliases and discontinued domains before expanding.

US-1 contains a curated selection and a frozen subset of FDIC BankFind
[active insured institutions](https://api.fdic.gov/banks/docs/) from index
`institutions_20261225100007`. The query selected active institutions with
INSFDIC=1 from classes N, NM, SM, SB, SI and SL. The snapshot retained
normalized two-label WEBADDR names containing "bank" under .bank, .com, .net,
.org or .us after removing www. and excluding citibank.com. This filter was
only used for snapshot preparation. There is no runtime keyword rule.
Insurance references include [California](https://www.insurance.ca.gov/01-consumers/105-type/1-auto/tollfreenbrs.cfm)
and [Maryland](https://insurance.maryland.gov/Consumer/Pages/AutoRateGuide-InsurerContacts.aspx).

## Publishing a list update

Run the following from the repository root. Each output line has the form
`DOMAIN-SUFFIX,domain`. The client profile assigns the policy once and
keeps the US rule ahead of the regional rules and GeoIP.

```sh
python3 setup/shadowrocket/build-routes.py --output /tmp/US.list
python3 setup/shadowrocket/build-routes.py --check --output /tmp/US.list
```

Upload that exact file to the TOLF public files bucket under `SR/US.list`
as `text/plain` with `Cache-Control: public, max-age=300`. Retain the
previous version until the public file has been compared with the build.

```sh
curl -fsS https://files.tolf.is/SR/US.list -o /tmp/tolf-live-US.list
python3 setup/shadowrocket/build-routes.py --check --output /tmp/tolf-live-US.list
```

List-only updates require no API restart or website deployment. Verify that
the client has refreshed its local copy before testing matching domains.

## Profile generator verification

```sh
python3 setup/password-auth/build.py
python3 setup/shadowrocket/build-routes.py --check
python3 tests/password-auth/test_password_auth.py
node tests/shadowrocket-config.cjs
node tests/shadowrocket-direct.cjs
node tests/shadowrocket-devices.cjs
node tests/ios-manual-clients.cjs
node tests/shadowrocket-browser.cjs
```

Bump the front-end resource versions when changing scripts. Use synthetic
credentials in tests. The production API has additional device and account
code. Apply the reviewed template section to the current module, preserving
its other functions. Confirm device link option forwarding and compare
generated files before publishing the web client. Test observed exit IPs and
the Shadowrocket policy log on iOS separately.
