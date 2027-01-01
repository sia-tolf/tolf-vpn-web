"""Optional password credentials for existing TOLF account/session storage."""
import hashlib
import hmac
import re
import secrets
import sqlite3
import threading
import time
import uuid
from contextlib import contextmanager
from datetime import timedelta
from urllib.parse import quote
from fastapi import HTTPException, Request
from fastapi.responses import JSONResponse, Response

VERSION = 1
N = 131072
KDF_SLOTS = threading.BoundedSemaphore(2)
HEADERS = {'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer'}
COMMON = {'passwordpassword', '123456789012345', '1234567890123456', 'qwertyuiopasdfgh', 'password123456789'}


def username(value):
    if not isinstance(value, str) or not re.fullmatch(r'[A-Za-z0-9][A-Za-z0-9_.-]{2,31}', value):
        raise HTTPException(400, 'invalid_username')
    return value.lower()


# Registration has its own format. Keep accepting existing credentials on login,
# recovery and when managing an already-created account.
def registration_username(value):
    if not isinstance(value, str) or not re.fullmatch(r'[A-Za-z0-9]{4,16}', value):
        raise HTTPException(400, 'invalid_username')
    return value.lower()


def registration_password(value):
    if not isinstance(value, str) or not re.fullmatch(r'[A-Za-z0-9]{8,16}', value):
        raise HTTPException(400, 'invalid_password')
    return password(value)


def new_username(value):
    name = username(value)
    if not 8 <= len(name) <= 16:
        raise HTTPException(400, 'invalid_username')
    return name


def password(value):
    if not isinstance(value, str) or not 8 <= len(value) <= 16 or len(value.encode('utf-8')) > 512 or '\x00' in value:
        raise HTTPException(400, 'invalid_password')
    if value.lower() in COMMON or len(set(value)) < 5:
        raise HTTPException(400, 'weak_password')
    return value


def derive(value, salt):
    if not KDF_SLOTS.acquire(blocking=False):
        raise HTTPException(429, 'try_later', headers={'Retry-After': '5'})
    try:
        return hashlib.scrypt(value.encode('utf-8'), salt=salt, n=N, r=8, p=1, dklen=32, maxmem=256*1024*1024)
    finally:
        KDF_SLOTS.release()


SHADOWROCKET_TTL = 300
SHADOWROCKET_FILENAME = 'TOLF Shadowrocket.conf'
SHADOWROCKET_TEMPLATE = """# TOLF Shadowrocket
__TOLF_HEADER__

[General]
bypass-system = true
skip-proxy = localhost, *.local, *.lan, *.home.arpa, 127.0.0.1, 10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16
tun-excluded-routes = 127.0.0.0/8, 169.254.0.0/16, 224.0.0.0/4, 255.255.255.255/32
dns-server = 10.254.0.53#proxy=TOLF_Riga
fallback-dns-server = 10.254.0.53#proxy=TOLF_Riga
proxy-dns-server = system
dns-direct-system = true
ipv6 = false
prefer-ipv6 = false
private-ip-answer = true
icmp-auto-reply = true
udp-policy-not-supported-behaviour = REJECT

[Proxy]
TOLF_Moscow = openconnect, oc.tolf.is, 4443, user=__TOLF_USERNAME__, password=__TOLF_PASSWORD__, udp=1
TOLF_Riga = openconnect, oc-riga.tolf.is, 443, user=__TOLF_USERNAME__, password=__TOLF_PASSWORD__, udp=1
TOLF_New_York = openconnect, oc-us.tolf.is, 4443, user=__TOLF_USERNAME__, password=__TOLF_PASSWORD__, udp=1
TOLF_Saint_Petersburg = openconnect, oc-spb.tolf.is, 4443, user=__TOLF_USERNAME__, password=__TOLF_PASSWORD__, udp=1
# TOLF-PROXY BEGIN v1
# TOLF-PROXY END v1

[Proxy Group]
__TOLF_RU_GROUP__TOLF = select, TOLF_Riga, TOLF_New_York, select=0

[Rule]
DOMAIN-SUFFIX,tolf.is,DIRECT
IP-CIDR,10.254.0.53/32,TOLF_Riga,no-resolve
# TOLF-LAN BEGIN v1
# TOLF-LAN END v1
DOMAIN-SUFFIX,local,DIRECT
DOMAIN-SUFFIX,lan,DIRECT
DOMAIN-SUFFIX,home.arpa,DIRECT
IP-CIDR,127.0.0.0/8,DIRECT,no-resolve
IP-CIDR,169.254.0.0/16,DIRECT,no-resolve
IP-CIDR,10.0.0.0/8,DIRECT,no-resolve
IP-CIDR,172.16.0.0/12,DIRECT,no-resolve
IP-CIDR,192.168.0.0/16,DIRECT,no-resolve
IP-CIDR,224.0.0.0/4,DIRECT,no-resolve
RULE-SET,https://files.tolf.is/SR/US.list,__TOLF_US__
__TOLF_DIRECT__GEOIP,US,__TOLF_US__
FINAL,__TOLF_OTHER__

[Host]
localhost = 127.0.0.1

[MITM]
enable = false
"""
SHADOWROCKET_MARKERS = re.compile(r'__TOLF_(?:HEADER|USERNAME|PASSWORD|DIRECT|RU_GROUP|US|OTHER)__')


def shadowrocket_content(name, value, options):
    if not isinstance(options, dict):
        raise HTTPException(400, 'invalid_shadowrocket_options')
    countries = options.get('directCountries')
    manual = options.get('manualPassword')
    # Older pages can still request profiles without the regional rules.
    version = options.get('routingVersion', 1)
    keep = options.get('keepCountries', False)
    if type(version) is not int or version not in (1, 2) or not isinstance(keep, bool) or not isinstance(manual, bool):
        raise HTTPException(400, 'invalid_shadowrocket_options')
    allowed = ('RU', 'LV', 'US', 'OTHER') if version == 2 else ('RU', 'LV')
    if (not isinstance(countries, list) or len(countries) > len(allowed) or
            any(c not in allowed for c in countries) or len(set(countries)) != len(countries)):
        raise HTTPException(400, 'invalid_shadowrocket_options')
    regional = version == 2 or keep
    if not re.fullmatch(r'[a-z0-9][a-z0-9_.-]{2,31}', name):
        raise HTTPException(400, 'invalid_username')
    if not manual and (not value or value != value.strip() or any(ch.isspace() or ord(ch) < 32 or ord(ch) in (34, 35, 39, 44, 59, 92, 127, 65279) for ch in value)):
        raise HTTPException(400, 'manual_password_required')
    ru_policy = 'DIRECT' if 'RU' in countries else 'Moscow_First'
    country_rules = []
    if regional or 'RU' in countries:
        country_rules.extend(f'DOMAIN-SUFFIX,{suffix},{ru_policy}' for suffix in ('ru', 'su', 'xn--p1ai'))
        country_rules.extend(f'DOMAIN-SET,https://files.tolf.is/SR/RU-{i}.txt,{ru_policy}' for i in (1, 2, 3))
    if 'LV' in countries:
        country_rules.append('DOMAIN-SUFFIX,lv,DIRECT')
    elif version == 2:
        country_rules.append('DOMAIN-SUFFIX,lv,TOLF_Riga')
    values = {
        '__TOLF_HEADER__': '# Enter the account password in each server before connecting.' if manual else '# Contains your account password. Keep this file private.',
        '__TOLF_USERNAME__': name,
        '__TOLF_PASSWORD__': '' if manual else value,
        '__TOLF_RU_GROUP__': ('Moscow_First = fallback, TOLF_Moscow, TOLF_Saint_Petersburg, url=https://captive.apple.com/hotspot-detect.html, interval=60, timeout=8\n'
                              if regional and ru_policy == 'Moscow_First' else ''),
        '__TOLF_US__': 'DIRECT' if 'US' in countries else 'TOLF_New_York',
        '__TOLF_OTHER__': 'DIRECT' if 'OTHER' in countries else 'TOLF_Riga',
        '__TOLF_DIRECT__': ''.join(rule+'\n' for rule in country_rules),
    }
    return SHADOWROCKET_MARKERS.sub(lambda match: values[match.group()], SHADOWROCKET_TEMPLATE)


def install(app, ns):
    @contextmanager
    def db():
        con = sqlite3.connect(ns['DB'], timeout=30)
        try:
            with con:
                yield con
        finally:
            con.close()

    with db() as con:
        # Refuse an incompatible server rather than infer its schema.
        for table, required in {
            'users': {'id', 'created_at', 'webauthn_user_id', 'recovery_code_hash'},
            'sessions': {'token_hash', 'user_id', 'created_at', 'expires_at'},
            'challenges': {'user_id', 'webauthn_user_id'},
        }.items():
            if not required <= {r[1] for r in con.execute('PRAGMA table_info('+table+')')}:
                raise RuntimeError('Unsupported TOLF schema: '+table)
        con.execute('''CREATE TABLE IF NOT EXISTS account_passwords (
            user_id TEXT PRIMARY KEY, username TEXT UNIQUE NOT NULL,
            salt BLOB NOT NULL, digest BLOB NOT NULL, created_at TEXT NOT NULL)''')
        con.execute('CREATE TABLE IF NOT EXISTS password_attempts (key TEXT PRIMARY KEY, started REAL NOT NULL, count INTEGER NOT NULL)')
        # Existing handlers do not all enable foreign_keys. Cleanup must still run.
        con.execute('''CREATE TRIGGER IF NOT EXISTS password_account_delete AFTER DELETE ON users
            BEGIN DELETE FROM account_passwords WHERE user_id=OLD.id; END''')
    for key in ('utc_now', 'utc_iso', 'SESSION_DAYS', 'SESSION_COOKIE', 'ORIGIN', 'generate_recovery_code', 'recovery_code_hash'):
        if key not in ns:
            raise RuntimeError('Missing TOLF interface: '+key)

    def guard(request, action, login):
        if request.headers.get('origin') != ns['ORIGIN'] or request.headers.get('content-type','').split(';')[0].strip() != 'application/json':
            raise HTTPException(403, 'invalid_origin')
        address = request.client.host if request.client else 'unknown'
        # Persistent, shared across workers. Ignore caller-supplied forwarding headers.
        keys = [(action+':global', 300), (action+':ip:'+hashlib.sha256(address.encode()).hexdigest(), 20),
                (action+':login:'+hashlib.sha256(login.encode()).hexdigest(), 10)]
        now = time.time()
        with db() as con:
            con.execute('BEGIN IMMEDIATE')
            con.execute('DELETE FROM password_attempts WHERE started<?', (now-900,))
            for key, limit in keys:
                row = con.execute('SELECT count FROM password_attempts WHERE key=?', (key,)).fetchone()
                if row and row[0] >= limit:
                    raise HTTPException(429, 'too_many_attempts', headers={'Retry-After':'900'})
            for key, _ in keys:
                con.execute('INSERT INTO password_attempts VALUES (?,?,1) ON CONFLICT(key) DO UPDATE SET count=count+1', (key,now))

    def session(con, uid, data):
        now = ns['utc_now']()
        token = secrets.token_urlsafe(32)
        con.execute('INSERT INTO sessions(token_hash,user_id,created_at,expires_at) VALUES (?,?,?,?)',
                    (hashlib.sha256(token.encode()).digest(), uid, ns['utc_iso'](now), ns['utc_iso'](now+timedelta(days=ns['SESSION_DAYS']))))
        response = JSONResponse({'status':'ok', **data}, headers=HEADERS)
        response.set_cookie(key=ns['SESSION_COOKIE'], value=token, max_age=ns['SESSION_DAYS']*86400,
                            httponly=True, secure=True, samesite='lax', path='/')
        return response

    # One claim per account. Token hashes and profiles live only in process memory.
    claims = {}
    claims_lock = threading.Lock()

    def expire_claim(uid, key):
        with claims_lock:
            record = claims.get(uid)
            if record and record['key'] == key:
                claims.pop(uid)

    def issue_shadowrocket(uid, name, value, options, digest, session_hash):
        content = shadowrocket_content(name, value, options)
        raw = secrets.token_urlsafe(32)
        key = hashlib.sha256(raw.encode()).digest()
        timer = threading.Timer(SHADOWROCKET_TTL, expire_claim, args=(uid, key))
        timer.daemon = True
        with claims_lock:
            previous = claims.get(uid)
            if previous:
                previous['timer'].cancel()
            elif len(claims) >= 256:
                return None
            claims[uid] = {
                'key': key, 'content': content, 'name': name, 'digest': digest,
                'session_hash': session_hash, 'deadline': time.monotonic()+SHADOWROCKET_TTL,
                'timer': timer,
            }
            timer.start()
        return 'https://config.tolf.is/shadowrocket-install/'+raw+'/'+quote(SHADOWROCKET_FILENAME)

    @app.api_route('/shadowrocket-install/{token}/{filename}', methods=['GET', 'HEAD'])
    def download_shadowrocket(request: Request, token: str, filename: str):
        headers = {**HEADERS, 'X-Robots-Tag': 'noindex, nofollow', 'X-Content-Type-Options': 'nosniff'}
        if not re.fullmatch(r'[A-Za-z0-9_-]{43}', token):
            return Response(status_code=404, headers=headers)
        key = hashlib.sha256(token.encode()).digest()
        with claims_lock:
            matches = [(uid, record) for uid, record in claims.items() if hmac.compare_digest(key, record['key'])]
            if not matches:
                return Response(status_code=404, headers=headers)
            uid, record = matches[0]
            if record['deadline'] <= time.monotonic() or filename != SHADOWROCKET_FILENAME:
                return Response(status_code=404, headers=headers)
            if request.method == 'GET':
                claims.pop(uid)
                record['timer'].cancel()
        with db() as con:
            current = con.execute("""SELECT p.digest, p.username FROM account_passwords p
                JOIN users u ON u.id=p.user_id JOIN sessions s ON s.user_id=u.id
                WHERE u.id=? AND s.token_hash=? AND s.expires_at>?""",
                (uid, record['session_hash'], ns['utc_iso'](ns['utc_now']()))).fetchone()
        if not current or current[1] != record['name'] or not hmac.compare_digest(current[0], record['digest']):
            return Response(status_code=404, headers=headers)
        if request.method == 'HEAD':
            return Response(headers={**headers, 'Content-Length':str(len(record['content'].encode('utf-8')))}, media_type='text/plain')
        return Response(record['content'], media_type='text/plain', headers=headers)

    @app.get('/password/capabilities')
    def capabilities():
        return JSONResponse({'version':VERSION, 'accountManagement':True, 'verifyAccountPassword':True,
                             'createOnly':True, 'shadowrocketInstall':True, 'minPasswordLength':8, 'maxPasswordLength':16,
                             'minRegistrationUsernameLength':4, 'maxRegistrationUsernameLength':16,
                             'registrationAlphanumeric':True}, headers=HEADERS)

    @app.post('/password/register')
    def register(request: Request, payload: dict):
        login = registration_username(payload.get('username'))
        guard(request, 'register', login)
        value = registration_password(payload.get('password'))
        salt = secrets.token_bytes(16)
        digest = derive(value, salt)
        uid = str(uuid.uuid4())
        code = ns['generate_recovery_code']()
        with db() as con:
            con.execute('BEGIN IMMEDIATE')
            if con.execute('SELECT 1 FROM account_passwords WHERE username=?', (login,)).fetchone():
                raise HTTPException(409, 'username_taken')
            con.execute('INSERT INTO users(id,created_at,webauthn_user_id,recovery_code_hash) VALUES (?,?,?,?)',
                        (uid, ns['utc_iso'](ns['utc_now']()), secrets.token_bytes(32), ns['recovery_code_hash'](code)))
            con.execute('INSERT INTO account_passwords VALUES (?,?,?,?,?)', (uid, login, salt, digest, ns['utc_iso'](ns['utc_now']())))
            if ns.get('record_trial_registration'):
                ns['record_trial_registration'](con, uid, payload, 'password')
            elif payload.get('registrationPurpose') is not None:
                raise HTTPException(503, 'trial_registration_unavailable')
            response = session(con, uid, {'username':login, 'recoveryCode':code})
        return response

    @app.post('/password/login')
    def login(request: Request, payload: dict):
        name = username(payload.get('username'))
        guard(request, 'login', name)
        value = payload.get('password')
        if not isinstance(value,str) or not 1 <= len(value) <= 128 or len(value.encode('utf-8')) > 512:
            raise HTTPException(401, 'invalid_credentials')
        with db() as con:
            row = con.execute('SELECT p.user_id,p.salt,p.digest FROM account_passwords p JOIN users u ON u.id=p.user_id WHERE p.username=?', (name,)).fetchone()
        candidate = derive(value, row[1] if row else b'TOLF-dummy-salt!')
        if not row or not hmac.compare_digest(candidate, row[2]):
            raise HTTPException(401, 'invalid_credentials')
        with db() as con:
            con.execute('BEGIN IMMEDIATE')
            # A reset or account deletion during the KDF must invalidate this login.
            current = con.execute('SELECT p.digest FROM account_passwords p JOIN users u ON u.id=p.user_id WHERE p.user_id=?', (row[0],)).fetchone()
            if not current or not hmac.compare_digest(current[0], row[2]):
                raise HTTPException(401, 'invalid_credentials')
            response = session(con, row[0], {'username':name})
        return response

    @app.post('/password/recover')
    def recover(request: Request, payload: dict):
        name = username(payload.get('username'))
        guard(request, 'recover', name)
        code = payload.get('recoveryCode')
        if not isinstance(code,str) or not 1 <= len(code) <= 128:
            raise HTTPException(401, 'invalid_recovery')
        old_hash = ns['recovery_code_hash'](code)
        with db() as con:
            row = con.execute('SELECT u.id,u.recovery_code_hash FROM users u JOIN account_passwords p ON p.user_id=u.id WHERE p.username=?', (name,)).fetchone()
        if not row or not hmac.compare_digest(row[1], old_hash):
            raise HTTPException(401, 'invalid_recovery')
        value = password(payload.get('password'))
        salt = secrets.token_bytes(16)
        digest = derive(value, salt)
        new_code = ns['generate_recovery_code']()
        with db() as con:
            con.execute('BEGIN IMMEDIATE')
            # Code consumption, password replacement, session revocation are atomic.
            changed = con.execute('UPDATE users SET recovery_code_hash=? WHERE id=? AND recovery_code_hash=?',
                                  (ns['recovery_code_hash'](new_code),row[0],old_hash))
            if changed.rowcount != 1:
                raise HTTPException(401, 'invalid_recovery')
            con.execute('UPDATE account_passwords SET salt=?,digest=? WHERE user_id=?', (salt,digest,row[0]))
            con.execute('DELETE FROM sessions WHERE user_id=?', (row[0],))
            con.execute('DELETE FROM challenges WHERE user_id=?', (row[0],))
            response = session(con, row[0], {'username':name,'recoveryCode':new_code})
        return response

    @app.get('/password/account')
    def account(request: Request):
        uid = ns['authenticated_user_id'](request)
        with db() as con:
            row = con.execute('SELECT p.username FROM users u LEFT JOIN account_passwords p ON p.user_id=u.id WHERE u.id=?', (uid,)).fetchone()
        if not row:
            raise HTTPException(401, 'authentication_required')
        return JSONResponse({'enabled':row[0] is not None, 'username':row[0]}, headers=HEADERS)

    @app.post('/password/set')
    def set_password(request: Request, payload: dict):
        uid = ns['authenticated_user_id'](request)
        guard(request, 'set', uid)
        value = password(payload.get('password'))
        with db() as con:
            existing = con.execute('SELECT username FROM account_passwords WHERE user_id=?', (uid,)).fetchone()
        if payload.get('createOnly') is True and existing:
            raise HTTPException(409, 'account_password_exists')
        name = existing[0] if existing else new_username(payload.get('username'))
        salt = secrets.token_bytes(16)
        digest = derive(value, salt)
        with db() as con:
            con.execute('BEGIN IMMEDIATE')
            # Recheck the exact session after hashing: recovery/logout may have revoked it.
            token = request.cookies.get(ns['SESSION_COOKIE'], '')
            valid = con.execute('SELECT 1 FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.user_id=? AND s.token_hash=? AND s.expires_at>?',
                                (uid, hashlib.sha256(token.encode()).digest(), ns['utc_iso'](ns['utc_now']()))).fetchone()
            if not valid:
                raise HTTPException(401, 'authentication_required')
            current = con.execute('SELECT username FROM account_passwords WHERE user_id=?', (uid,)).fetchone()
            if payload.get('createOnly') is True and current:
                raise HTTPException(409, 'account_password_exists')
            if current:
                name = current[0]
                con.execute('UPDATE account_passwords SET salt=?,digest=? WHERE user_id=?', (salt,digest,uid))
            else:
                if con.execute('SELECT 1 FROM account_passwords WHERE username=?', (name,)).fetchone():
                    raise HTTPException(409, 'username_taken')
                con.execute('INSERT INTO account_passwords VALUES (?,?,?,?,?)', (uid,name,salt,digest,ns['utc_iso'](ns['utc_now']())))
            con.execute('DELETE FROM sessions WHERE user_id=?', (uid,))
            con.execute('DELETE FROM challenges WHERE user_id=?', (uid,))
            response = session(con, uid, {'username':name})
        return response

    @app.post('/password/verify')
    def verify_account_password(request: Request, payload: dict):
        uid = ns['authenticated_user_id'](request)
        with db() as con:
            row = con.execute('SELECT username,salt,digest FROM account_passwords WHERE user_id=?', (uid,)).fetchone()
        guard(request, 'login', row[0] if row else uid)
        value = payload.get('password')
        if not isinstance(value, str) or not 1 <= len(value) <= 128 or len(value.encode('utf-8')) > 512:
            raise HTTPException(401, 'invalid_credentials')
        candidate = derive(value, row[1] if row else b'TOLF-dummy-salt!')
        if not row or not hmac.compare_digest(candidate, row[2]):
            raise HTTPException(401, 'invalid_credentials')
        with db() as con:
            # Verification never issues a login cookie or changes the account password.
            token = request.cookies.get(ns['SESSION_COOKIE'], '')
            current = con.execute('''SELECT p.digest FROM account_passwords p
                JOIN users u ON u.id=p.user_id JOIN sessions s ON s.user_id=u.id
                WHERE u.id=? AND s.token_hash=? AND s.expires_at>?''',
                (uid, hashlib.sha256(token.encode()).digest(), ns['utc_iso'](ns['utc_now']()))).fetchone()
            if not current or not hmac.compare_digest(current[0], row[2]):
                raise HTTPException(401, 'authentication_required')
        result = {'username':row[0]}
        if 'shadowrocketInstall' in payload:
            url = issue_shadowrocket(uid, row[0], value, payload['shadowrocketInstall'],
                                      row[2], hashlib.sha256(token.encode()).digest())
            if url:
                result.update(shadowrocketInstallUrl=url, shadowrocketInstallExpiresIn=SHADOWROCKET_TTL)
        return JSONResponse(result, headers=HEADERS)


