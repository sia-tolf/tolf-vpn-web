# Shadowrocket US routing pilot

The standalone demo at `/shadowrocket-preview/?lang=ru&v=4` builds a separate
copy of a TOLF profile. The profile, login, password and entered hostnames
stay on the device. Only example names go into URL fragments. The page has
no API access. The browser evaluates rules using both possible results of a
GeoIP lookup. It cannot observe the active VPN or the client's GeoIP database.

## Routing

* The two-city default retains private networks and direct TOLF control traffic.
  It points TOLF DNS at Riga and uses the direct New York OpenConnect endpoint
  `oc-us.tolf.is:4443`. It suspends the original Russian and Latvian site rules
  and Russian fallback groups in the copy. New York and Riga are individual
  policies. An outage does not trigger a fallback to a Russian proxy.
* Domain suffix rules for .gov, .mil and all four US lists always select New York.
  Subdomains are included. Shared platforms, .us, .bank and .insurance as whole
  zones have no fixed route. There is no exception list for Google or Zoom.
* The editor at `/shadowrocket-preview/editor.html` permits additional New York
  and Riga domain rules. Saved edits only affect copies built from that page.
  An older local draft is retained. Only compatible rules migrate.
* The optional country checkbox (`countries=keep`) preserves the six original
  RU rules, the optional direct .lv rule and the original fallback groups.
  The preview uses a snapshot of RU-1/2/3. In this mode the client fetches the
  original TOLF lists. These also contain some shared services such as
  storage.googleapis.com and firebaseinstallations.googleapis.com.
* The last two active rules are `GEOIP,US,TOLF_New_York` and `FINAL,TOLF_Riga`.
  Unmatched addresses, including database misses, use Riga. The IP country
  comes from Shadowrocket at connection time. The chosen policy is independent
  of the selected TOLF group in Config mode.

The full profile export changes both rules and connection settings. The rules
text is for review only. The simple demo requires an original TOLF profile
to avoid overwriting existing personal edits. The editor supports updating
and restoring v1 and v2 pilots. It validates the original TOLF sections and
rejects additional public rules that could take priority. Restoration uses
reversible comments, without copying credentials. Rebuild a copy to pick up
list changes.

## Reviewing the lists

The four files in `shadowrocket-preview/lists/` contain ASCII domains, one per
line. Comments start with #. US-1 covers banks and insurers, US-2 shopping
and delivery, US-3 news and entertainment and US-4 other services.
These are explicit service lists, not an exhaustive directory. Some services
also use third-party infrastructure that is evaluated independently.

US-1 combines a curated selection with a frozen subset of FDIC BankFind
[active insured institutions](https://api.fdic.gov/banks/docs/) from index
`institutions_20261225100007`. The subset was prepared from the institutions
endpoint with `filters=ACTIVE:1 AND INSFDIC:1`, fields WEBADDR, BKCLASS, NAME,
CERT, STALP, ASSET and INSFDIC. Only classes N, NM, SM, SB, SI and SL were
considered. We normalized the web host, stripped a leading www., kept
two-label names ending in .bank, .com, .net, .org or .us with "bank" in the
normalized name, and excluded citibank.com. This selection runs only when
preparing the frozen list. No keywords in visitor requests are matched.
Other selected US banking sites appear at the top. Insurance references
include [California](https://www.insurance.ca.gov/01-consumers/105-type/1-auto/tollfreenbrs.cfm)
and [Maryland](https://insurance.maryland.gov/Consumer/Pages/AutoRateGuide-InsurerContacts.aspx).
Review new entries, global operators, aliases and discontinued domains before
rebuilding. Never fetch a third-party catalog at profile creation time.

## Tests

Run with Node 22 or later, Playwright and Chromium.

```sh
node tests/shadowrocket-preview/catalog.cjs --check
node tests/shadowrocket-preview/rules.cjs
node tests/shadowrocket-preview/browser.cjs
```

Rebuild after reviewing lists with `node tests/shadowrocket-preview/catalog.cjs`.
Use `--refresh-ru` to update the RU snapshot after review. Validation rejects
overlaps and unexpected single-label entries. Use only synthetic credentials.
To exercise server templates too, supply SR_MOCK_DIR with mock-0.conf through
mock-3.conf for direct countries [], [RU], [LV], [RU,LV]. Browser tests use
isolated responses by default. SR_LIVE=1 targets the published preview.
Test the actual iOS import, policy log, DNS and exit IPs separately before
changing account-issued profiles.
