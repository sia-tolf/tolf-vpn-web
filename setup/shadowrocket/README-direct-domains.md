# Shadowrocket country routing

The Russian and Latvian checkboxes start unchecked for a new account. The same
settings apply to downloaded files and installation links.

| Sites | Checked | Unchecked |
| --- | --- | --- |
| .ru, .su, .рф (xn--p1ai) and the RU-1, RU-2 and RU-3 domain sets | DIRECT | Moscow_First, with Moscow as primary and Saint Petersburg as the only backup |
| .lv | DIRECT | Follows the main TOLF selection |

The three domain sets are referenced in both modes. The Russian route is
independent of the main server selection. These rules come after the DNS
exception and local network rules and before FINAL,TOLF.

Preferences contain only country codes and are stored under
tolfShadowrocketDirect:v1:<encoded account id> in this browser's local storage.
An explicitly empty choice is saved. Accounts have independent choices. Unavailable
storage falls back to per-page memory. Credentials and generated files are never stored.

GET /client-country is an optional, private/no-store hint. It uses the request
client address and the existing, regularly updated RIPE allocation registry.
It returns RU, LV, or null. Allocation country is approximate and a VPN can
change the visible country. The hint never changes the user's choice or checks
an option, including when it arrives late.

Installed profiles keep their selected rules while travelling. Generate and
import a new configuration to change them on a device.

## Install the optional API hint

Run /opt/tolf-api/venv/bin/python3 setup/shadowrocket/install-direct-country.py
from the checked-out web source. The installer backs up the existing API source,
copies client_country.py to /opt/tolf-api/tolf_client_country.py, and appends
one idempotent registration to main.py. Restart only tolf-api to load it.
VPN node services and existing API routes are not modified.

## Checks

- /opt/tolf-api/venv/bin/python3 tests/shadowrocket-country.py
- node tests/shadowrocket-config.cjs
- node tests/shadowrocket-direct.cjs (jsdom)
- Existing iOS manual-client/setup-mode regressions and tests/shadowrocket-browser.cjs

The browser checks use synthetic credentials, mocked country responses and
downloaded configurations at 320, 390 and 1024 pixels in light and dark themes.
