import importlib.util
import json
from pathlib import Path
import plistlib
import sys
import tempfile
import types
import unittest
from unittest.mock import patch

CANDIDATE = Path(__file__).resolve().parents[2] / "setup/anyconnect/relay-api"
def load(name, filename):
    spec = importlib.util.spec_from_file_location(name, CANDIDATE / filename)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module
# This unit test covers relay selection, not a production host's GeoIP data.
# Keep classification deterministic and avoid importing files from /opt/tolf-api.
location = types.SimpleNamespace(
    recommendation=lambda address: "moscow" if address == "176.226.199.30" else None
)
with patch.dict(sys.modules, {"tolf_location": location}):
    endpoint = load("tolf_oc_endpoint", "tolf_oc_endpoint.py")
shortcuts = load("relay_shortcuts", "../tolf_oc_shortcuts.py")
catalog_fixture = types.SimpleNamespace(LEGACY={
    "moscow": {"host": "oc.tolf.is:4443", "name": "Moscow"},
    "riga": {"host": "oc-riga.tolf.is:443", "name": "Riga"},
    "us": {"host": endpoint.DIRECT, "name": "New York"},
})
with patch.dict(sys.modules, {
    "tolf_oc_endpoint": endpoint,
    "tolf_oc_shortcuts": shortcuts,
    "tolf_node_catalog": catalog_fixture,
}):
    profile = load("relay_mobileconfig", "tolf_oc_mobileconfig.py")

class RelayTests(unittest.TestCase):
    def test_four_ingress_pilot_shares_one_identity(self):
        catalog = {**catalog_fixture.LEGACY,
                   "spb": {"host":"oc-spb.tolf.is:4443","name":"Saint Petersburg"}}
        row = {"id":"7c6f1f95-ada3-4d0a-a2d3-6d019a703264","label":"Test"}
        calls = []
        def bundle(device):
            calls.append(device["id"])
            return b"dummy-p12", "test"
        authority = types.SimpleNamespace(bundle=bundle)
        first = plistlib.loads(profile.make_all_ingress_pilot(row,authority,catalog))
        self.assertEqual(calls,[row["id"]])
        certificate,*vpns = first["PayloadContent"]
        self.assertEqual(certificate["PayloadType"],"com.apple.security.pkcs12")
        self.assertEqual(len(vpns),4)
        self.assertEqual({vpn["VPN"]["RemoteAddress"] for vpn in vpns},
                         {value["host"] for value in catalog.values()})
        self.assertEqual({vpn["UserDefinedName"] for vpn in vpns}, {"TOLF Moscow","TOLF Riga","TOLF New York","TOLF Saint Petersburg"})
        self.assertEqual(len({vpn["PayloadUUID"] for vpn in vpns}),4)
        for vpn in vpns:
            self.assertEqual(vpn["VPN"]["PayloadCertificateUUID"],certificate["PayloadUUID"])
            self.assertEqual(vpn["VPN"]["OnDemandEnabled"],0)
            self.assertNotIn("OnDemandRules",vpn["VPN"])
        second = plistlib.loads(profile.make_all_ingress_pilot(row,authority,catalog))
        single = plistlib.loads(profile.make_combined_profile(row,authority,catalog["riga"]["host"],"Riga",production=True,catalog=catalog))
        self.assertEqual(first["PayloadUUID"],second["PayloadUUID"])
        self.assertEqual([v["PayloadUUID"] for v in first["PayloadContent"]],
                         [v["PayloadUUID"] for v in second["PayloadContent"]])
        all_ids = {v["PayloadUUID"] for v in [first,*first["PayloadContent"]]}
        single_ids = {v["PayloadUUID"] for v in [single,*single["PayloadContent"]]}
        self.assertTrue(all_ids.isdisjoint(single_ids))

    def test_refresh_all_vpns_without_replacing_certificate_or_profile(self):
        import itertools
        catalog = {**catalog_fixture.LEGACY, "spb": {"host": "spb.invalid", "name": "Saint Petersburg"}}
        row = {"id": "test", "label": "iPad"}
        authority = types.SimpleNamespace(bundle=lambda _: (b"example", "test"))
        previous = None
        for combination in itertools.product((False, True), repeat=4):
            cities = {k for k, enabled in zip(catalog, combination) if enabled}
            for repeat in range(2):
                result = plistlib.loads(profile.make_all_ingress_pilot(
                    row, authority, catalog, cities, renew_vpns=True))
                cert, *vpns = result["PayloadContent"]
                self.assertEqual(len(vpns), 4)
                for vpn in vpns:
                    settings = vpn["VPN"]
                    enabled = settings["RemoteAddress"] in {catalog[k]["host"] for k in cities}
                    self.assertEqual(settings["OnDemandEnabled"], int(enabled))
                    self.assertEqual(settings.get("OnDemandRules", []), [{"Action": "Connect"}] if enabled else [])
                    self.assertFalse(settings.get("OnDemandUserOverrideDisabled", 0))
                    self.assertEqual(settings["PayloadCertificateUUID"], cert["PayloadUUID"])
                if previous:
                    self.assertEqual(previous["PayloadContent"][0], cert)
                    for key in ("PayloadUUID", "PayloadIdentifier"):
                        self.assertEqual(previous[key], result[key])
                        old = {item[key] for item in previous["PayloadContent"][1:]}
                        new = {item[key] for item in vpns}
                        self.assertEqual(len(new), 4)
                        self.assertTrue(new.isdisjoint(old))
                previous = result

    def test_pilot_scoped_to_one_active_admin_device(self):
        import sqlite3
        from contextlib import closing
        with tempfile.TemporaryDirectory() as tmp, patch.object(
                profile, "_DEMAND_PREFS", Path(tmp)/"preferences.json"), patch.object(
                profile, "_DEMAND_TARGET", {"user":"admin", "device":"tablet"}):
            database = Path(tmp)/"fake.db"
            with closing(sqlite3.connect(database)) as c:
                c.executescript("""
                    CREATE TABLE admin_roles(user_id);
                    CREATE TABLE oc_devices(id,user_id,state);
                    CREATE TABLE oc_device_platforms(device_id,platform);
                    INSERT INTO admin_roles VALUES ('admin');
                    INSERT INTO oc_devices VALUES ('tablet','admin','active'),('other','admin','active');
                    INSERT INTO oc_device_platforms VALUES ('tablet','ios'),('other','ios');
                """)
                row = {"id":"tablet", "state":"active"}
                self.assertFalse(profile.demand_pilot("admin","other",database))
                self.assertFalse(profile.demand_pilot("stranger","tablet",database))
                self.assertFalse(profile.valid_demand({"enabled":True,"cities":["bogus"]}))
                self.assertTrue(profile.demand_pilot("admin","tablet",database))
                selected = {"enabled":True,"cities":["moscow","riga"]}
                profile.save_demand("tablet",selected)
                self.assertEqual(profile.demand_fields("admin",row,database),{"iosDemandPilot":selected})
                c.execute("DELETE FROM admin_roles")
                c.commit()
                self.assertEqual(profile.demand_fields("admin",row,database),{})

    def test_country_selection_and_stable_profile_identity(self):
        catalog = {"moscow":{"host":"oc.tolf.is:4443","name":"Moscow"},
                   "riga":{"host":"oc-riga.tolf.is:443","name":"Riga"},
                   "us":{"host":endpoint.DIRECT,"name":"New York"}}
        row = {"id":"7c6f1f95-ada3-4d0a-a2d3-6d019a703264","label":"Test"}
        authority = types.SimpleNamespace(bundle=lambda row:(b"dummy-p12", "test"))
        request = lambda ip:types.SimpleNamespace(client=types.SimpleNamespace(host=ip))
        with tempfile.TemporaryDirectory() as tmp:
            endpoint.CONFIG = Path(tmp)/"relay.json"
            endpoint.CONFIG.write_text(json.dumps({"enabled":True}))
            direct = endpoint.request_catalog(catalog, request("188.214.39.114"))
            relay = endpoint.request_catalog(catalog, request("176.226.199.30"))
            self.assertEqual(relay["us"]["host"],endpoint.RELAY)
            for ip in ["188.214.39.114","162.252.174.201","192.168.200.64",None]:
                self.assertEqual(endpoint.request_catalog(catalog,request(ip))["us"]["host"],endpoint.DIRECT)
            self.assertEqual(relay["moscow"],catalog["moscow"])
            self.assertEqual(relay["riga"],catalog["riga"])
            self.assertEqual(catalog["us"]["host"],endpoint.DIRECT)
            docs = [plistlib.loads(profile.make_combined_profile(row,authority,c["us"]["host"],"New York",production=True,catalog=c)) for c in [direct,relay]]
            self.assertEqual(docs[0]["PayloadUUID"],docs[1]["PayloadUUID"])
            self.assertEqual(docs[1]["PayloadDisplayName"],"TOLF New York AnyConnect")
            self.assertEqual(docs[1]["PayloadContent"][1]["VPN"]["RemoteAddress"],endpoint.RELAY)
            endpoint.CONFIG.write_text(json.dumps({"enabled":False}))
            self.assertEqual(endpoint.request_catalog(catalog,request("176.226.199.30"))["us"]["host"],endpoint.DIRECT)
            endpoint.CONFIG.write_text("broken")
            self.assertEqual(endpoint.request_catalog(catalog,request("176.226.199.30"))["us"]["host"],endpoint.DIRECT)

if __name__ == "__main__":
    unittest.main()
