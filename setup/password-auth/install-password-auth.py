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
