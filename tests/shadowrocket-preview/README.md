# Shadowrocket US routing pilot

The preview is standalone at `/shadowrocket-preview/?lang=ru`. It never issues
a profile, edits a subscription or changes a user's account. Use only synthetic
profiles in automated tests. The preview has no network access to the API.

The initial screen compares example sites using the standard pilot. Visitors
can also enter a hostname. No site is contacted. Riga is the initial example
server. It is not inferred from the visitor's session and changing it does
not modify exports. The preview evaluates both possible IP results through
the profile's resolver and displays both cities if they differ. Explicit
exceptions such as Google follow the selected example server. The explicit
trial action creates a separate copy of the user's original TOLF profile on
the device. It uses standard US rules with GeoIP enabled. The native share
menu is optional and opens only when the user requests it.

The full simulator and rule editor live at `/shadowrocket-preview/editor.html`.
Saved edits apply to copies exported from that page only. The simple trial
refuses previously modified pilot files to avoid replacing custom US rules.

## Rule sources and review

The five files in `shadowrocket-preview/lists/` contain manually selected
candidate domains, one lowercase ASCII name per line. Use punycode for IDNs.
US-1 covers finance and insurance, US-2 retail and delivery, US-3 media and
US-4 other services. US-EXCEPT keeps the selected TOLF group, including for
Zoom under .us. Shared infrastructure and third-party authentication domains
need separate review before changing routes. Inclusion does not establish
availability, operator nationality or the location of a server.

The simulator checks the RU snapshot by literal hostname. Existing RU list
references and any personal rules in the input keep their original positions.
The new block immediately precedes `FINAL,TOLF`. It contains personal edits,
US lists, exceptions, .gov/.mil/.us, then optional US GeoIP. The dropdown in
the simulator supplies a hypothetical GeoIP result only. The profile uses the
client's GeoIP data. Existing policy switches are never rewritten. The copied
profile embeds the US rules. Updates require rebuilding the copy.

Run these commands from the repository root with Node 22 and Playwright
Chromium installed.

```sh
node tests/shadowrocket-preview/catalog.cjs --check
node tests/shadowrocket-preview/rules.cjs
node tests/shadowrocket-preview/browser.cjs
```

After editing a list, rebuild with `node tests/shadowrocket-preview/catalog.cjs`.
Use `--refresh-ru` only for a reviewed update from the published TOLF RU lists.
Validation rejects new overlaps and unexpected single-label entries. Review
the two known Google API host exceptions when updating the catalog.

Browser tests use isolated responses by default. Set `SR_LIVE=1` to verify
the published preview with synthetic input. Before any general rollout, import
a pilot copy on iOS, check matching policies and observed exit IPs, and test
multi-domain services and New York availability on actual devices.
