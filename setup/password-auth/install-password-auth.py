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
