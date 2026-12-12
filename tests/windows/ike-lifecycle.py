"""Integration check for an installed PPKG template, isolated database and ephemeral authority."""
import contextlib, json, sqlite3, tempfile, uuid
from pathlib import Path
from types import SimpleNamespace
from xml.etree import ElementTree as ET
from fastapi import FastAPI, HTTPException
import tolf_windows as w
import tolf_windows_ca as ca
from ike_traffic_owner import owner_for

with tempfile.TemporaryDirectory() as tmp:
    root = Path(tmp)
    cert = w.certificates
    cert.ROOT = root/'certs'
    cert.ROOT.mkdir()
    cert.CA = root/'ca'
    ca.initialize(cert.CA)
    user = str(uuid.uuid4())
    profiles = SimpleNamespace(PROFILE_DIR=root,initialize=lambda:None,_atomic_write=lambda p,data:p.write_bytes(data))
    ctx = dict(DB=str(root/'test.db'),authenticated_user_id=lambda request:request,tolf_profiles=profiles,
               tolf_promos=SimpleNamespace(account_operation=lambda *_:contextlib.nullcontext()))
    points = {'riga':'sr','moscow':'','spb':'auto','us':'auto'}
    w.routes.available=lambda _:w.routes.MODES
    calls=[]
    def mock(ctx,action,row,issued=None):
        calls.append((action,row['server'],issued and issued['serial']))
        if (action,row['server']) in fail: raise HTTPException(503,'test failure')
    cert.rpc=mock
    app=FastAPI()
    w.install(app,ctx)
    w.initialize()
    api={r.name:r.endpoint for r in app.routes}
    fail={('apply','moscow')}
    payload=dict(name='Win & 1',requestId=str(uuid.uuid4()),points=points,packageFormat='ppkg')
    def expect(code,fn,*args):
        try:fn(*args)
        except HTTPException as error:
            assert error.status_code==code,error
        else:raise AssertionError(code)
    expect(400,api['create'],user,dict(payload,points={}))
    expect(400,api['create'],user,dict(payload,points={'riga':'bad'}))
    expect(503,api['create'],user,payload)
    assert not list(root.glob('*.ppkg'))
    fail.clear()
    result=api['create'](user,payload)
    device=result['device']
    ident=device['id']
    assert [n for a,n,s in calls[-4:]]==list(points)
    assert len({s for a,n,s in calls})==1
    token=result['profileUrl'].split('/')[-1]
    metadata,data=w.load(token)
    assert metadata['points']==points
    archive=root/(token+'.windows.ppkg')
    extracted=root/'check'
    w.ppkg.run(['apply',str(archive),'1',str(extracted),'--no-acls'])
    runtimes=list(extracted.rglob('*.provxml'))
    assert len(runtimes)==6
    addresses=[]
    for f in runtimes:
        for parm in ET.parse(f).findall(".//parm[@name='ProfileXML']"):
            profile=ET.fromstring(parm.get('value'))
            addresses.append(profile.findtext('NativeProfile/Servers'))
            assert profile.findtext('NativeProfile/Authentication/MachineMethod')=='Certificate'
    assert sorted(addresses)==sorted(w.ppkg.HOSTS.values())
    assert len(ET.parse(extracted/'Multivariant/0/Prov/RunTime.xml').getroot())==6
    assert json.loads(api['devices'](user).body)['devices'][0]['points']==points
    expect(404,api['profile'],ident,str(uuid.uuid4()),{})
    expect(409,api['create'],user,dict(payload,points={'us':'lv'}))
    api['profile'](ident,user,{})
    assert len({s for a,n,s in calls})==1
    with w.db() as c:
        for n in points:
            assert owner_for(c,device['username'],n)[0]==user
        assert owner_for(c,device['username'],'other') is None
    fail.add(('remove','moscow'))
    expect(503,api['delete'],ident,user)
    assert [n for a,n,s in calls[-4:]]==list(points)
    assert w.owned(user,ident)['state']=='deleting'
    assert not archive.exists()
    fail.clear()
    api['delete'](ident,user)
    assert not json.loads(api['devices'](user).body)['devices']
    expect(410,api['profile'],ident,user,{})
    print('PASS: native PPKG, four hosts, shared certificate, accounting, access checks, retries and revocation')
