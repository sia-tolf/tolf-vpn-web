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
