#!/usr/bin/env python3
"""Install additive password authentication on London; keep existing API handlers."""
import ast
import base64
import fcntl
import hashlib
import json
import os
from pathlib import Path
import shutil
import socket
import sqlite3
import subprocess
import tempfile
import time
import urllib.request
import zlib

PAYLOAD = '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'
MARKER = '# TOLF password authentication v1'


def patch(source):
    tree = ast.parse(source)
    names = {n.name for n in tree.body if isinstance(n, (ast.FunctionDef, ast.AsyncFunctionDef))}
    if not {'authenticated_user_id','generate_recovery_code','recovery_code_hash','passkey_register_finish'} <= names:
        raise RuntimeError('Unrecognized account API; nothing changed')
    if MARKER in source:
        return source
    result = source + '\n'+MARKER+'\nimport tolf_password_auth\ntolf_password_auth.install(app, globals())\n'
    compile(result,'main.py','exec')
    return result


def main():
    if os.geteuid()!=0 or socket.gethostname()!='EDISUK':
        raise SystemExit('Run as root on London (EDISUK)')
    root=Path('/opt/tolf-api'); first=root/'main.py'
    with open('/var/lock/tolf-password-install.lock','a') as lock:
        fcntl.flock(lock,fcntl.LOCK_EX|fcntl.LOCK_NB)
        original=first.read_text(); modified=patch(original)
        module=zlib.decompress(base64.b64decode(PAYLOAD)).decode()
        compile(module,'tolf_password_auth.py','exec')
        # Test real schema compatibility read-only before changing files.
        tree=ast.parse(original)
        dbs=[ast.literal_eval(n.value) for n in tree.body if isinstance(n,ast.Assign) and any(isinstance(t,ast.Name) and t.id=='DB' for t in n.targets)]
        if len(dbs)!=1 or not Path(dbs[0]).is_file():
            raise RuntimeError('Cannot locate account database; nothing changed')
        con=sqlite3.connect('file:'+dbs[0]+'?mode=ro',uri=True)
        try:
            required={'users':{'id','created_at','webauthn_user_id','recovery_code_hash'},'sessions':{'token_hash','user_id','created_at','expires_at'},'challenges':{'user_id','webauthn_user_id'}}
            for table,columns in required.items():
                if not columns <= {r[1] for r in con.execute('PRAGMA table_info('+table+')')}:
                    raise RuntimeError('Unsupported schema: '+table)
        finally:
            con.close()
        backup=Path(tempfile.mkdtemp(prefix='tolf-password-backup-',dir='/root'))
        targets={first:modified,root/'tolf_password_auth.py':module}
        existed={p:p.exists() for p in targets}
        for p in targets:
            if p.exists():shutil.copy2(p,backup/p.name)
        # Online backup provides a consistent snapshot even when WAL is enabled.
        with sqlite3.connect('file:'+dbs[0]+'?mode=ro',uri=True) as source, sqlite3.connect(backup/'tolf.db') as dest:
            source.backup(dest)
        os.chmod(backup/'tolf.db',0o600)
        print('Backup:',backup,flush=True)
        owner=first.stat()
        def write(path,value):
            fd,name=tempfile.mkstemp(dir=root,prefix='.password-')
            try:
                with os.fdopen(fd,'w') as f:f.write(value);f.flush();os.fsync(f.fileno())
                os.chown(name,owner.st_uid,owner.st_gid);os.chmod(name,owner.st_mode & 0o777)
                os.replace(name,path)
            finally:
                if os.path.exists(name):os.unlink(name)
        try:
            for p,value in targets.items():write(p,value)
            subprocess.run(['systemctl','restart','tolf-api.service'],check=True,timeout=40)
            for attempt in range(8):
                try:
                    with urllib.request.urlopen('https://api.tolf.is/password/capabilities',timeout=5) as r:data=json.load(r)
                    if data.get('version')!=1 or data.get('accountManagement') is not True:raise RuntimeError('Capabilities mismatch')
                    subprocess.run(['systemctl','is-active','--quiet','tolf-api.service'],check=True)
                    break
                except Exception:
                    if attempt==7:raise
                    time.sleep(1)
        except Exception:
            # Do not roll back the database: that could erase concurrent user work.
            for p in targets:
                if existed[p]:shutil.copy2(backup/p.name,p)
                else:p.unlink(missing_ok=True)
            subprocess.run(['systemctl','restart','tolf-api.service'],check=False,timeout=40)
            raise
    print('OK: password registration, login and recovery enabled.')
    print('Existing account credentials and VPN settings were not changed.')

if __name__=='__main__':main()
