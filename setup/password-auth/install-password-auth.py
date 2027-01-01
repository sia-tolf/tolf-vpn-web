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
