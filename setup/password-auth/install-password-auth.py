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
