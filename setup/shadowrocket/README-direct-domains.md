# Shadowrocket site routing

The My VPN form at `/?client=shadowrocket` creates a configuration locally or
requests a single-use import link. Both include a single RULE-SET reference to
[US.list](https://files.tolf.is/SR/US.list). Shadowrocket fetches the list separately.
Profiles with the old inline snapshot require a one-time reimport. Subsequent
changes at this URL apply when the client refreshes its rule set.
The old preview and editor URLs only redirect here.

## Order in Global Routing → Config

1. Preserve DIRECT for tolf.is and local networks, retain the two insertion
   slots for personal proxy and LAN rules. Route TOLF DNS via TOLF_Riga.
2. Send .gov, .mil and all listed US suffixes including subdomains directly
   to TOLF_New_York at oc-us.tolf.is:4443.
3. Apply regional rules only if the user explicitly enables them. See below.
4. Send other US IPs to TOLF_New_York with GEOIP,US.
5. FINAL selects TOLF_Riga, including when GeoIP has no match.

Four named nodes remain available to preserve credentials and personal
configurations. The default TOLF group contains only Riga and New York.
The rules do not fall back to Russian nodes. GeoIP uses the client's database
and the address for each connection. There is no global rule for .us, .bank,
.insurance, Google, BBC, or Zoom. Third-party resources match independently.

## Regional options

The shared fieldset starts with `keepCountries=false`. The two country
checkboxes are shown when the separate country rules are enabled.

| Sites with regional options enabled | Checked | Unchecked |
| --- | --- | --- |
| .ru, .su, .рф and RU-1, RU-2 and RU-3 | DIRECT | Moscow_First, backup Saint Petersburg |
| .lv | DIRECT | GeoIP then Riga |

The old country choices remain available per account in local storage.
A region is never enabled automatically by a country hint or an old preference.
With the master switch off, both clients send an empty directCountries array.
For older requests, an explicitly checked direct country remains DIRECT.
Moscow is only enabled by an explicit keepCountries boolean. The optional
RU lists also contain shared hosts such as storage.googleapis.com.

The checkboxes affect newly generated configurations. Installed profiles are
unchanged until reimported. No generated credentials are kept in local storage.
The device link handler on the live service passes keepCountries and
directCountries on to the same template used by the account link handler.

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
keeps the US rule ahead of the optional regional rules and GeoIP.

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
