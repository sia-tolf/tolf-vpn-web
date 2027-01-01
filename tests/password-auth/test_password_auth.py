import hashlib
import json
import importlib.util
import secrets
import sqlite3
import subprocess
import tempfile
import unittest
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
from pathlib import Path
from unittest.mock import patch
from fastapi import FastAPI, HTTPException, Request
from fastapi.testclient import TestClient

ROOT=Path(__file__).resolve().parents[2]
spec=importlib.util.spec_from_file_location('password_auth',ROOT/'setup/password-auth/tolf_password_auth.py')
mod=importlib.util.module_from_spec(spec);spec.loader.exec_module(mod)
SCHEMA='''
CREATE TABLE users(id TEXT PRIMARY KEY,created_at TEXT NOT NULL,webauthn_user_id BLOB,recovery_code_hash BLOB);
CREATE UNIQUE INDEX idx_users_webauthn_user_id ON users(webauthn_user_id);
CREATE TABLE sessions(token_hash BLOB PRIMARY KEY,user_id TEXT NOT NULL,created_at TEXT NOT NULL,expires_at TEXT NOT NULL);
CREATE TABLE challenges(id TEXT PRIMARY KEY,user_id TEXT,kind TEXT,challenge BLOB,created_at TEXT,webauthn_user_id BLOB,passkey_name TEXT);
CREATE TABLE passkeys(credential_id BLOB PRIMARY KEY,user_id TEXT,public_key BLOB,sign_count INTEGER,created_at TEXT,name TEXT);
'''
PASS='PersonalTest42'
NEW='Personal-Test73'

class PasswordTests(unittest.TestCase):
    def setUp(self):
        self.tmp=tempfile.TemporaryDirectory();self.addCleanup(self.tmp.cleanup)
        self.db=str(Path(self.tmp.name)/'db')
        with sqlite3.connect(self.db) as con:con.executescript(SCHEMA)
        ns={'DB':self.db,'SESSION_COOKIE':'tolf_session','SESSION_DAYS':30,'ORIGIN':'https://vpn.tolf.is',
            'utc_now':lambda:datetime.now(timezone.utc),'utc_iso':lambda v:v.isoformat(),
            'generate_recovery_code':lambda:'TOLF-'+secrets.token_hex(16).upper(),
            'recovery_code_hash':lambda c:hashlib.sha256(c.strip().upper().encode()).digest()}
        self.app=FastAPI();mod.install(self.app,ns)
        # The existing API session contract (hashed cookie token, expiring database row).
        @self.app.get('/me')
        def me(request:Request):
            token=request.cookies.get('tolf_session','')
            with sqlite3.connect(self.db) as con:
                row=con.execute('SELECT user_id FROM sessions WHERE token_hash=? AND expires_at>?', (hashlib.sha256(token.encode()).digest(),ns['utc_iso'](ns['utc_now']()))).fetchone()
            if not row:raise HTTPException(401)
            return {'userId':row[0]}
        ns['authenticated_user_id']=lambda request:me(request)['userId']
        self.client=TestClient(self.app,base_url='https://api.tolf.is',headers={'Origin':ns['ORIGIN']})

    def post(self,path,body,status=200,client=None):
        r=(client or self.client).post('/password/'+path,json=body)
        self.assertEqual(r.status_code,status,r.text)
        return r

    def register(self,name='lenawork'):
        return self.post('register',{'username':name,'password':PASS})

    def rows(self,sql,args=()):
        with sqlite3.connect(self.db) as con:return con.execute(sql,args).fetchall()

    def test_shadowrocket_local_slots_and_country_routes(self):
        slots = ['# TOLF-PROXY BEGIN v1', '# TOLF-PROXY END v1',
                 '# TOLF-LAN BEGIN v1', '# TOLF-LAN END v1']
        for countries in ([], ['LV'], ['RU'], ['LV', 'RU']):
            with self.subTest(countries=countries):
                text = mod.shadowrocket_content('test-user', '', {
                    'directCountries': countries, 'keepCountries': True, 'manualPassword': True})
                lines = text.splitlines()
                for marker in slots:
                    self.assertEqual(lines.count(marker), 1)
                for start, end in (slots[:2], slots[2:]):
                    self.assertEqual(lines.index(start) + 1, lines.index(end))
                order = ['[Proxy]', *slots[:2], '[Proxy Group]', '[Rule]',
                         'IP-CIDR,10.254.0.53/32,TOLF_Riga,no-resolve', *slots[2:],
                         'DOMAIN-SUFFIX,lan,DIRECT', 'IP-CIDR,10.0.0.0/8,DIRECT,no-resolve',
                         'IP-CIDR,172.16.0.0/12,DIRECT,no-resolve',
                         'IP-CIDR,192.168.0.0/16,DIRECT,no-resolve']
                policy = 'DIRECT' if 'RU' in countries else 'Moscow_First'
                suffixes = [f'DOMAIN-SUFFIX,{s},{policy}' for s in ('ru', 'su', 'xn--p1ai')]
                sets = [f'DOMAIN-SET,https://files.tolf.is/SR/RU-{i}.txt,{policy}' for i in (1, 2, 3)]
                self.assertEqual([x for x in lines if x.startswith('DOMAIN-SET,')], sets)
                self.assertEqual([x for x in lines if x.startswith(('DOMAIN-SUFFIX,ru,', 'DOMAIN-SUFFIX,su,', 'DOMAIN-SUFFIX,xn--p1ai,'))], suffixes)
                self.assertEqual([x.split(', url=')[0] for x in lines if x.startswith('Moscow_First = ')],
                                 [] if 'RU' in countries else ['Moscow_First = fallback, TOLF_Moscow, TOLF_Saint_Petersburg'])
                order.extend(['RULE-SET,https://files.tolf.is/SR/US.list,TOLF_New_York'] + suffixes + sets + ['GEOIP,US,TOLF_New_York','FINAL,TOLF_Riga', '[Host]'])
                indices = [lines.index(item) for item in order]
                self.assertEqual(indices, sorted(indices))
                self.assertEqual(lines.count('FINAL,TOLF_Riga'), 1)
                self.assertEqual('DOMAIN-SUFFIX,lv,DIRECT' in lines, 'LV' in countries)

    def test_shadowrocket_default(self):
        for manual in (False, True):
            text = mod.shadowrocket_content('test-user', PASS, {'manualPassword':manual,'directCountries':[]})
            self.assertIn('oc-us.tolf.is, 4443,', text)
            self.assertNotIn('oc-us-moscow', text)
            rules = text.split('[Rule]')[1]
            us_set = 'RULE-SET,https://files.tolf.is/SR/US.list,TOLF_New_York'
            self.assertEqual([x for x in rules.splitlines() if x.startswith('RULE-SET,')], [us_set])
            self.assertNotRegex(rules, r'DOMAIN-SUFFIX,[^,\n]+,TOLF_New_York')
            self.assertIn(us_set + '\nGEOIP,US,TOLF_New_York\nFINAL,TOLF_Riga', rules)
            self.assertLess(len(text.encode('utf-8')), 4096)
            self.assertNotIn('Moscow',rules)
            self.assertNotIn('google.com,',rules)
            self.assertEqual(PASS in text, not manual)
        with self.assertRaises(HTTPException):
            mod.shadowrocket_content('test-user', PASS, {'manualPassword':False,'directCountries':[],'keepCountries':'no'})

    def test_shadowrocket_four_routes(self):
        codes = ('RU', 'LV', 'US', 'OTHER')
        inputs = [['test-user', PASS, manual, [c for i, c in enumerate(codes) if mask & (1 << i)]]
                  for mask in range(16) for manual in (False, True)]
        js = ("require('./js/shadowrocket-config.js');"
              "const cases=JSON.parse(require('fs').readFileSync(0,'utf8'));"
              "process.stdout.write(JSON.stringify(cases.map(a=>TolfShadowrocketConfig.build(...a))));")
        browser = json.loads(subprocess.check_output(['node', '-e', js], cwd=ROOT, text=True, input=json.dumps(inputs)))
        self.assertEqual(len(browser), 32)
        for args, expected in zip(inputs, browser):
            name, password, manual, direct = args
            with self.subTest(direct=direct, manual=manual):
                options = {'routingVersion':2, 'directCountries':direct, 'manualPassword':manual}
                self.assertEqual(mod.shadowrocket_content(name, password, options), expected)
        for version, direct in [(2,['US','US']), (2,['XX']), (2,['OTHER\nFINAL,DIRECT']), (2,[{}]),
                                (1,['OTHER']), (1,['US']), (True,[]), (3,[]), ('2',[])]:
            with self.assertRaises(HTTPException):
                mod.shadowrocket_content('test-user', PASS, {'routingVersion':version,
                                         'directCountries':direct,'manualPassword':False})

    def test_shadowrocket_one_time_download(self):
        self.register()
        options = {'directCountries':['RU','LV'], 'manualPassword':False, 'routingVersion':2}
        result = self.post('verify', {'password':PASS, 'shadowrocketInstall':options}).json()
        self.assertEqual(result['shadowrocketInstallExpiresIn'], 300)
        url = result['shadowrocketInstallUrl']
        self.assertTrue(url.startswith('https://config.tolf.is/shadowrocket-install/'))
        self.assertEqual(url.rsplit('/',1)[1], 'TOLF%20Shadowrocket.conf')
        guest = TestClient(self.app, base_url='https://config.tolf.is')
        self.assertEqual(guest.head(url).status_code, 200)
        response = guest.get(url)
        self.assertEqual(response.status_code, 200)
        self.assertIn('no-store',response.headers['cache-control'])
        expected = subprocess.check_output(['node','-e',
            "require('./js/shadowrocket-config.js'); process.stdout.write(TolfShadowrocketConfig.build('lenawork','PersonalTest42',false,['RU','LV']));"],cwd=ROOT,text=True)
        self.assertEqual(response.text,expected)
        self.assertEqual(response.text.count('RULE-SET,https://files.tolf.is/SR/US.list,TOLF_New_York'), 1)
        self.assertNotIn('chase.com', response.text)
        self.assertEqual(guest.get(url).status_code,404)

        options['manualPassword'] = True
        first = self.post('verify',{'password':PASS,'shadowrocketInstall':options}).json()['shadowrocketInstallUrl']
        latest = self.post('verify',{'password':PASS,'shadowrocketInstall':options}).json()['shadowrocketInstallUrl']
        self.assertEqual(guest.get(first).status_code,404)
        response = guest.get(latest)
        self.assertEqual(response.status_code,200)
        self.assertNotIn(PASS,response.text)
        self.assertEqual(response.text.count('password=, udp=1'),4)
        revoked = self.post('verify',{'password':PASS,'shadowrocketInstall':options}).json()['shadowrocketInstallUrl']
        with sqlite3.connect(self.db) as con:
            con.execute('DELETE FROM sessions')
        self.assertEqual(guest.get(revoked).status_code,404)

    def test_new_lengths_and_legacy_login(self):
        for name in ('abc', 'a' * 17, 'old-name', 'dot.name', 'under_score', 'new user', 'Логин'):
            self.post('register', {'username':name, 'password':PASS}, 400)
        for value in ('Ab34567', 'Ab345678901234567', 'Example!', 'With space', 'Пароль123'):
            self.post('register', {'username':'testuser', 'password':value}, 400)
        for name, value in [('1Abc','Ab1cd789'), ('b'*16,'Ab1234cd5678Ef90')]:
            self.post('register', {'username':name, 'password':value})
            self.post('login', {'username':name.swapcase(), 'password':value})
            self.post('login', {'username':name, 'password':value.swapcase()}, 401)
        self.post('register', {'username':'1ABC', 'password':PASS}, 409)
        legacy_password = 'Previously accepted long password'
        salt = secrets.token_bytes(16)
        with sqlite3.connect(self.db) as con:
            con.execute('UPDATE account_passwords SET username=?,salt=?,digest=? WHERE username=?',
                        ('old', salt, mod.derive(legacy_password, salt), 'b' * 16))
        self.post('login', {'username':'old', 'password':legacy_password})
        with sqlite3.connect(self.db) as con:
            con.execute("UPDATE account_passwords SET username='old.name-test_1' WHERE username='old'")
        self.post('login', {'username':'Old.Name-Test_1', 'password':legacy_password})

    def test_registration_login_cookie_and_no_plaintext(self):
        r=self.register('LenaWork');self.assertEqual(r.json()['username'],'lenawork')
        self.assertEqual(r.headers['cache-control'],'no-store')
        for flag in ['HttpOnly','Secure','SameSite=lax']:self.assertIn(flag,r.headers['set-cookie'])
        uid=self.client.get('/me').json()['userId']
        data=self.rows('SELECT salt,digest FROM account_passwords')[0]
        self.assertEqual(len(data[0]),16);self.assertEqual(len(data[1]),32)
        self.assertNotIn(PASS.encode(),Path(self.db).read_bytes())
        self.assertNotIn(r.json()['recoveryCode'].encode(),Path(self.db).read_bytes())
        self.assertEqual(self.rows('SELECT length(webauthn_user_id) FROM users'),[(32,)])
        self.client.cookies.clear()
        self.post('login',{'username':'LENAwork','password':PASS[0].swapcase()+PASS[1:]},401)
        self.post('login',{'username':'LENAwork','password':PASS})
        self.assertEqual(self.client.get('/me').json()['userId'],uid)
        self.post('login',{'username':'lenawork','password':'incorrect'},401)
        self.post('login',{'username':'unknown','password':'incorrect'},401)

    def test_duplicate_and_unique_salts(self):
        self.register();self.register('anotheruser')
        self.post('register',{'username':'LENAWORK','password':PASS},409)
        self.assertEqual(len(self.rows('SELECT id FROM users')),2)
        rows=self.rows('SELECT salt,digest FROM account_passwords')
        self.assertNotEqual(rows[0][0],rows[1][0]);self.assertNotEqual(rows[0][1],rows[1][1])

    def test_verify_own_password_without_changing_sessions(self):
        self.register('ownerone')
        token=self.client.cookies.get('tolf_session')
        sessions=self.rows('SELECT * FROM sessions')
        credentials=self.rows('SELECT * FROM account_passwords')
        response=self.post('verify',{'password':PASS,'username':'somebody-else'})
        self.assertEqual(response.json(),{'username':'ownerone'})
        self.assertNotIn('set-cookie',response.headers)
        self.assertEqual(response.headers['cache-control'],'no-store')
        self.assertEqual(self.client.cookies.get('tolf_session'),token)
        self.assertEqual(self.rows('SELECT * FROM sessions'),sessions)
        self.assertEqual(self.rows('SELECT * FROM account_passwords'),credentials)
        self.post('verify',{'password':NEW},401)
        self.client.cookies.clear()
        self.post('verify',{'password':PASS},401)

    def test_verify_rechecks_revoked_session_and_changed_password(self):
        self.register();real=mod.derive
        def revoke(value,salt):
            result=real(value,salt)
            with sqlite3.connect(self.db) as con:con.execute('DELETE FROM sessions')
            return result
        with patch.object(mod,'derive',revoke):self.post('verify',{'password':PASS},401)
        self.post('login',{'username':'lenawork','password':PASS})
        def reset(value,salt):
            result=real(value,salt)
            with sqlite3.connect(self.db) as con:con.execute('UPDATE account_passwords SET digest=?',(b'x'*32,))
            return result
        with patch.object(mod,'derive',reset):self.post('verify',{'password':PASS},401)

    def test_create_only_cannot_replace_existing_or_concurrent_password(self):
        self.register();credentials=self.rows('SELECT * FROM account_passwords')
        sessions=self.rows('SELECT * FROM sessions')
        response=self.post('set',{'password':NEW,'createOnly':True},409)
        self.assertEqual(response.json()['detail'],'account_password_exists')
        self.assertEqual(self.rows('SELECT * FROM account_passwords'),credentials)
        self.assertEqual(self.rows('SELECT * FROM sessions'),sessions)
        with sqlite3.connect(self.db) as con:con.execute('DELETE FROM account_passwords')
        real=mod.derive
        def add_during_hash(value,salt):
            result=real(value,salt)
            with sqlite3.connect(self.db) as con:con.execute('INSERT INTO account_passwords VALUES (?,?,?,?,?)',credentials[0])
            return result
        with patch.object(mod,'derive',add_during_hash):
            self.post('set',{'username':'different-name','password':NEW,'createOnly':True},409)
        self.assertEqual(self.rows('SELECT * FROM account_passwords'),credentials)
        self.assertEqual(self.rows('SELECT * FROM sessions'),sessions)

    def test_reset_single_use_and_session_revocation(self):
        code=self.register().json()['recoveryCode'];old=self.client.cookies.get('tolf_session')
        uid=self.client.get('/me').json()['userId']
        with sqlite3.connect(self.db) as con:
            con.execute("INSERT INTO challenges(id,user_id,kind) VALUES ('pending',?,'passkey_add')",(uid,))
            con.execute("INSERT INTO passkeys(credential_id,user_id) VALUES (?,?)",(b'existing-key',uid))
        body={'username':'lenawork','password':NEW,'recoveryCode':code}
        r=self.post('recover',body);self.assertNotEqual(r.json()['recoveryCode'],code)
        self.post('recover',body,401)
        self.assertEqual(self.rows('SELECT count(*) FROM sessions'),[(1,)])
        self.assertEqual(self.rows('SELECT count(*) FROM challenges'),[(0,)])
        self.assertEqual(self.rows('SELECT count(*) FROM passkeys'),[(1,)])
        other=TestClient(self.app,base_url='https://api.tolf.is');other.cookies.set('tolf_session',old)
        self.assertEqual(other.get('/me').status_code,401)
        self.post('login',{'username':'lenawork','password':PASS},401)
        self.post('login',{'username':'lenawork','password':NEW})

    def test_recovery_cannot_change_other_user(self):
        code=self.register().json()['recoveryCode'];self.register('otheruser')
        self.post('recover',{'username':'otheruser','password':NEW,'recoveryCode':code},401)
        self.post('login',{'username':'otheruser','password':PASS})

    def test_concurrent_reset_only_one_wins(self):
        code=self.register().json()['recoveryCode']
        def run(_):
            c=TestClient(self.app,base_url='https://api.tolf.is',headers={'Origin':'https://vpn.tolf.is'})
            return c.post('/password/recover',json={'username':'lenawork','password':NEW,'recoveryCode':code}).status_code
        with ThreadPoolExecutor(2) as pool:codes=list(pool.map(run,range(2)))
        self.assertEqual(sorted(codes),[200,401])

    def test_rate_limit_and_restart_persistence(self):
        # Invalid recovery attempts are cheap but still persistently rate limited.
        body={'username':'nobody','password':NEW,'recoveryCode':'invalid'}
        for _ in range(10):self.post('recover',body,401)
        self.post('recover',body,429)
        app=FastAPI()
        # Persistence is in SQLite, not a process-local counter.
        self.assertEqual(self.rows("SELECT count FROM password_attempts WHERE key LIKE 'recover:login:%'"),[(10,)])

    def test_validation_origin_and_delete_cleanup(self):
        for name in ['', 'ab', '../root', 'юзер', 'a'*33]:
            self.post('register',{'username':name,'password':PASS},400)
        for value in ['short','a'*129,'passwordpassword']:
            self.post('register',{'username':'testuser','password':value},400)
        for path in ['register','login','recover']:
            r=self.client.post('/password/'+path,json={'username':'testuser','password':PASS},headers={'Origin':'https://evil.example'})
            self.assertEqual(r.status_code,403)
        self.register()
        with sqlite3.connect(self.db) as con:con.execute('DELETE FROM users')
        self.assertEqual(self.rows('SELECT count(*) FROM account_passwords'),[(0,)])
        self.post('login',{'username':'lenawork','password':PASS},401)

    def test_reset_during_login_cannot_issue_old_session(self):
        code=self.register().json()['recoveryCode'];real=mod.derive
        def interleave(value,salt):
            result=real(value,salt)
            with sqlite3.connect(self.db) as con:con.execute('UPDATE account_passwords SET digest=?',(b'x'*32,))
            return result
        with patch.object(mod,'derive',interleave):self.post('login',{'username':'lenawork','password':PASS},401)

    def test_manage_password_after_passkey_session(self):
        original=self.register().json()['recoveryCode']
        uid=self.client.get('/me').json()['userId']
        old_token=self.client.cookies.get('tolf_session')
        # A Passkey login issues the identical session contract. Use an independent
        # session, without submitting the account password to the management API.
        passkey_token=secrets.token_urlsafe(32)
        with sqlite3.connect(self.db) as con:
            con.execute('INSERT INTO sessions SELECT ?,user_id,created_at,expires_at FROM sessions LIMIT 1',(hashlib.sha256(passkey_token.encode()).digest(),))
            con.execute('INSERT INTO passkeys(credential_id,user_id) VALUES (?,?)',(b'passkey',uid))
        self.client.cookies.clear();self.client.cookies.set('tolf_session',passkey_token)
        metadata=self.client.get('/password/account')
        self.assertEqual(metadata.json(),{'enabled':True,'username':'lenawork'})
        self.assertEqual(metadata.headers['cache-control'],'no-store')
        self.assertNotIn('digest',metadata.text);self.assertNotIn(PASS,metadata.text)
        self.post('set',{'password':NEW,'username':'ignored-rename','userId':'someone-else'})
        self.assertEqual(self.client.get('/me').json()['userId'],uid)
        self.assertEqual(self.rows('SELECT username FROM account_passwords'),[('lenawork',)])
        self.assertEqual(self.rows('SELECT count(*) FROM passkeys'),[(1,)])
        self.assertEqual(self.rows('SELECT recovery_code_hash FROM users'),[(hashlib.sha256(original.encode()).digest(),)])
        self.assertEqual(self.rows('SELECT count(*) FROM sessions'),[(1,)])
        self.post('login',{'username':'lenawork','password':PASS},401)
        self.post('login',{'username':'lenawork','password':NEW})

    def test_add_password_to_passkey_only_account_and_isolation(self):
        self.register('ownerone');uid=self.client.get('/me').json()['userId']
        with sqlite3.connect(self.db) as con:con.execute('DELETE FROM account_passwords WHERE user_id=?',(uid,))
        self.assertEqual(self.client.get('/password/account').json(),{'enabled':False,'username':None})
        self.post('set',{'username':'new-login','password':NEW})
        self.assertEqual(self.rows('SELECT id FROM users'),[(uid,)])
        self.post('login',{'username':'new-login','password':NEW})
        other=TestClient(self.app,base_url='https://api.tolf.is',headers={'Origin':'https://vpn.tolf.is'})
        self.register('ownertwo')
        self.post('set',{'password':PASS,'userId':uid})
        self.assertEqual(self.rows('SELECT username FROM account_passwords WHERE user_id=?',(uid,)),[('new-login',)])
        self.assertEqual(other.get('/password/account').status_code,401)
        self.post('set',{'username':'new-login','password':NEW},401,client=other)
        self.post('login',{'username':'new-login','password':NEW})

    def test_revoked_session_cannot_set_password(self):
        self.register();real=mod.derive
        def revoke(value,salt):
            result=real(value,salt)
            with sqlite3.connect(self.db) as con:con.execute('DELETE FROM sessions')
            return result
        with patch.object(mod,'derive',revoke):self.post('set',{'password':NEW},401)
        self.post('login',{'username':'lenawork','password':PASS})

    def test_installer_is_additive_and_idempotent(self):
        spec=importlib.util.spec_from_file_location('installer',ROOT/'setup/password-auth/install-template.py')
        installer=importlib.util.module_from_spec(spec);spec.loader.exec_module(installer)
        source='\n'.join('def '+name+'(): pass' for name in ['authenticated_user_id','generate_recovery_code','recovery_code_hash','passkey_register_finish'])+'\n'
        updated=installer.patch(source);self.assertTrue(updated.startswith(source))
        self.assertEqual(installer.patch(updated),updated)
        with self.assertRaises(RuntimeError):installer.patch('x=1')

if __name__=='__main__':unittest.main()

