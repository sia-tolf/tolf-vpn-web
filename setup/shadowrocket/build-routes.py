"""Build the same checked-in routing data into both standalone generators."""
import argparse
import re
from pathlib import Path

here = Path(__file__).resolve().parent
root = here.parents[1]
parser = argparse.ArgumentParser()
parser.add_argument('--check', action='store_true')
args = parser.parse_args()
names = ['gov', 'mil']
for number in range(1, 5):
    rows = (here / 'lists' / f'US-{number}.txt').read_text(encoding='utf-8').splitlines()
    items = [s.strip() for s in rows if s.strip() and not s.lstrip().startswith('#')]
    if not items:
        raise ValueError(f'Empty US-{number}')
    for name in items:
        labels = name.split('.')
        if len(name) > 253 or len(labels) < 2 or not all(
                re.fullmatch(r'[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?', item) for item in labels):
            raise ValueError(name)
        if labels[-1] in ('ru', 'su', 'xn--p1ai', 'lv', 'local', 'lan', 'arpa') or name.endswith('.tolf.is'):
            raise ValueError(name)
    names.extend(items)
domains = set(names)
if len(domains) != len(names):
    raise ValueError('Duplicate domain')
for item in names:
    if any('.'.join(item.split('.')[i:]) in domains for i in range(1, len(item.split('.')))):
        raise ValueError('Nested domain '+item)
if domains.intersection({'google.com','googleapis.com','bbc.com','zoom.us','cloudflare.com','amazonaws.com',
                         'apple.com','tolf.is','td.com','americanexpress.com','ubs.com','citi.com'}):
    raise ValueError('Unexpected fixed route for a shared service')
for filename, prefix in [('js/shadowrocket-config.js', '  const usDomains = '),
                         ('setup/password-auth/tolf_password_auth.py', 'SHADOWROCKET_US_DOMAINS = ')]:
    path = root / filename
    original = path.read_text(encoding='utf-8')
    updated, count = re.subn('^' + re.escape(prefix) + r"'[a-z0-9 .-]*'",
                             prefix + repr(' '.join(names)), original, flags=re.MULTILINE)
    if count != 1:
        raise ValueError(filename)
    if args.check:
        if original != updated:
            raise SystemExit('Rebuild US routing data in ' + filename)
    elif original != updated:
        path.write_text(updated, encoding='utf-8')
print(f'US routes verified: {len(names)-2} domains plus .gov and .mil')
