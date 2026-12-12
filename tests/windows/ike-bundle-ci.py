"""Generate a credential-free Windows test package, without VPN connections to the network."""
import pathlib, shutil, subprocess, sys
from xml.etree import ElementTree as ET
sys.path.insert(0,'setup/windows/ppkg')
import personalize as p
out=pathlib.Path('ike-ci')
out.mkdir()
package=out/'four.ppkg'
shutil.copyfile('setup/windows/ppkg/diagnostic/TOLF-Crypto-Check.ppkg',package)
subprocess.run(['wimlib-imagex','extract',str(package),'1','--dest-dir=payload'],check=True)
runtime,=pathlib.Path('payload').rglob('*.provxml')
p.preserve_local_routes(runtime)
p.use_profile_xml(runtime)
files=p.expand_profiles(runtime,list(p.CITIES),'CI')
names=[ET.parse(f).find("./characteristic[@type='VPNv2']/characteristic") for f in files]
assert len(names)==4
assert [ET.fromstring(n.find('parm').get('value')).findtext('NativeProfile/Servers') for n in names]==[p.HOSTS[k] for k in p.CITIES]
subprocess.run(['wimlib-imagex','update',str(package),'1'],input='add "payload" /\n',text=True,check=True)
