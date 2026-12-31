"""Build the external Shadowrocket RULE-SET at files.tolf.is/SR/US.list."""
import argparse
import re
from pathlib import Path

here = Path(__file__).resolve().parent
root = here.parents[1]
parser = argparse.ArgumentParser()
parser.add_argument('--check', action='store_true', help='Validate without writing. Compare --output if supplied.')
parser.add_argument('--output', type=Path, help='Output path (default US.list in the current directory).')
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

required = {'gov', 'mil', 'chase.com', 'geico.com', 'statefarm.com', 'usps.com', '53.com'}
if not required <= domains:
    raise ValueError(f'Missing expected US suffixes: {sorted(required - domains)}')

# The policy belongs to the RULE-SET reference in the profile.
data = ''.join(f'DOMAIN-SUFFIX,{name}\n' for name in names).encode('ascii')
if args.check:
    if args.output and args.output.read_bytes() != data:
        raise SystemExit(f'{args.output} differs from the reviewed rules')
    for source in (root / 'js/shadowrocket-config.js', root / 'setup/password-auth/tolf_password_auth.py'):
        text = source.read_text(encoding='utf-8')
        if text.count('RULE-SET,https://files.tolf.is/SR/US.list,TOLF_New_York') != 1 or any(
                marker in text for marker in ('chase.com', 'DOMAIN-SUFFIX,gov,', 'SHADOWROCKET_US_DOMAINS', 'usDomains')):
            raise SystemExit(f'Expected one external US rule and no inline list in {source}')
else:
    (args.output or Path('US.list')).write_bytes(data)
print(f'US.list: {len(names)} rules ({len(names)-2} domains plus .gov and .mil), {len(data)} bytes')
