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
