from tolf_oc_endpoint import request_catalog
"""Temporary UK-only iOS AnyConnect combined-profile pilot.

Never store completed profiles or PKCS12 cleartext in public document roots.
"""

import plistlib
import uuid
from tolf_oc_shortcuts import vpn_name
from tolf_node_catalog import LEGACY


from pathlib import Path
import json
import os
import tempfile
import sqlite3
from contextlib import closing

# Both identifiers are configured outside the source tree. No label matching.
_DEMAND_ALLOW = Path("/etc/tolf-api/oc-demand-pilot.json")
_DEMAND_PREFS = Path("/var/lib/tolf-api/oc-demand-prefs.json")


try:
    _DEMAND_TARGET = json.loads(_DEMAND_ALLOW.read_text())
except (OSError, ValueError):
    _DEMAND_TARGET = None


def demand_pilot(user, device_id, database):
    if _DEMAND_TARGET != {"user": user, "device": device_id}:
        return False
    try:
        with closing(sqlite3.connect(database, timeout=2)) as con:
            return bool(con.execute("""
                SELECT 1 FROM oc_devices d JOIN admin_roles a ON a.user_id=d.user_id
                JOIN oc_device_platforms p ON p.device_id=d.id
                WHERE d.id=? AND d.user_id=? AND p.platform='ios' AND d.state='active'
            """, (device_id, user)).fetchone())
    except (OSError, ValueError, sqlite3.Error):
        return False


def valid_demand(data):
    if not isinstance(data, dict) or set(data) != {"enabled", "cities"}:
        return False
    cities = data["cities"]
    return (type(data["enabled"]) is bool and isinstance(cities, list)
            and len(cities) <= len(ALL_PILOT_ENTRIES)
            and all(isinstance(city, str) and city in dict(ALL_PILOT_ENTRIES) for city in cities)
            and len(cities) == len(set(cities)))


def demand_fields(user, row, database):
    if row["state"] != "active" or not demand_pilot(user, row["id"], database):
        return {}
    try:
        saved = json.loads(_DEMAND_PREFS.read_text())
        if isinstance(saved, dict) and saved.get("device") == row["id"] and valid_demand(saved.get("selection")):
            return {"iosDemandPilot": saved["selection"]}
    except (OSError, ValueError):
        pass
    return {"iosDemandPilot": {"enabled": False, "cities": [key for key, _ in ALL_PILOT_ENTRIES]}}


def save_demand(device_id, data):
    tmp = None
    try:
        with tempfile.NamedTemporaryFile(mode="w", dir=_DEMAND_PREFS.parent, delete=False) as fp:
            tmp = Path(fp.name)
            json.dump({"device": device_id, "selection": data}, fp)
            fp.flush()
            os.fsync(fp.fileno())
        os.replace(tmp, _DEMAND_PREFS)
    finally:
        if tmp is not None:
            tmp.unlink(missing_ok=True)


def make_combined_profile(row, authority, ingress, entry_name, production=False, include_buttons=False, catalog=None):
    catalog = catalog or LEGACY
    matches = [key for key, value in catalog.items() if value["host"] == ingress]
    if len(matches) != 1:
        raise ValueError("Unsupported ingress")
    entry_id = matches[0]
    if include_buttons and entry_id not in (*LEGACY, "us"):
        raise ValueError("WebClip buttons for this node are not prepared")
    pkcs12_bytes, pkcs12_password = authority.bundle(row)
    if production:
        # Stable per-device, per-entry identity: reinstall updates only this entry.
        def stable(kind):
            return str(uuid.uuid5(uuid.NAMESPACE_URL, "https://tolf.is/ios/anyconnect/" + row["id"] + "/" + entry_id + "/" + kind)).upper()
        cert_uuid = stable("certificate")
        vpn_uuid = stable("vpn")
        profile_uuid = stable("profile")
        prefix = "is.tolf.anyconnect.ios."
    else:
        cert_uuid = str(uuid.uuid4()).upper()
        vpn_uuid = str(uuid.uuid4()).upper()
        profile_uuid = str(uuid.uuid4()).upper()
        prefix = "is.tolf.anyconnect.combined."
    device_suffix = row["id"].replace("-", "")
    label = str(row["label"])[:36]

    certificate = {
        "PayloadType": "com.apple.security.pkcs12",
        "PayloadVersion": 1,
        "PayloadIdentifier": prefix + "identity." + device_suffix + "." + cert_uuid.lower(),
        "PayloadUUID": cert_uuid,
        "PayloadDisplayName": "TOLF AnyConnect certificate — " + label,
        "PayloadContent": pkcs12_bytes,
        "Password": pkcs12_password,
        "PayloadCertificateFileName": "TOLF-AnyConnect.p12",
    }

    vpn = {
        "PayloadType": "com.apple.vpn.managed",
        "PayloadVersion": 1,
        "PayloadIdentifier": prefix + "vpn." + device_suffix + "." + vpn_uuid.lower(),
        "PayloadUUID": vpn_uuid,
        "PayloadDisplayName": vpn_name(row, entry_name) + ("" if production else " (combined)"),
        "UserDefinedName": vpn_name(row, entry_name) + ("" if production else " (combined)"),
        "VPNType": "VPN",
        "VPNSubType": "com.cisco.anyconnect",
        "VPN": {
            "RemoteAddress": ingress,
            "AuthenticationMethod": "Certificate",
            "ProviderType": "packet-tunnel",
            "PayloadCertificateUUID": cert_uuid,
            "OnDemandEnabled": 1 if production else 0,
            "DisconnectOnIdle": 0,
            **({"OnDemandRules": [{"Action": "Connect"}]} if production else {}),
        },
    }

    # Behavioral XML is delivered by ocserv. Keep this managed payload focused
    # on the connection and certificate, without a second vendor-data import
    # at every On Demand provider activation.

    profile = {
        "PayloadType": "Configuration",
        "PayloadVersion": 1,
        "PayloadIdentifier": prefix + "config." + device_suffix + "." + profile_uuid.lower(),
        "PayloadUUID": profile_uuid,
        "PayloadDisplayName": vpn_name(row, entry_name) if production else "TOLF AnyConnect — combined test",
        "PayloadDescription": (
            "TOLF Cisco Secure Client: device certificate, VPN connection and automatic On Demand."
            if production else
            "TOLF iOS pilot: linked existing device certificate and new Cisco VPN entry. On Demand is off to preserve the existing working VPN."
        ),
        "PayloadOrganization": "TOLF",
        "PayloadRemovalDisallowed": False,
        "PayloadContent": [certificate, vpn],
    }
    if include_buttons:
        from tolf_oc_webclips import webclip_payloads
        profile["PayloadContent"].extend(webclip_payloads(row["id"], entry_id=entry_id, vpn_name=vpn_name(row, entry_name)))
    return plistlib.dumps(profile, fmt=plistlib.FMT_XML, sort_keys=False)


ALL_PILOT_ENTRIES = (
    ("moscow", "Moscow"),
    ("riga", "Riga"),
    ("us", "New York"),
    ("spb", "Saint Petersburg"),
)


def make_all_ingress_pilot(row, authority, catalog, on_demand=(), *, renew_vpns=False):
    """An independent removable profile with one identity and four VPN entries."""
    if any(key not in catalog for key, _ in ALL_PILOT_ENTRIES):
        raise ValueError("Four entry points are required")

    first_key, first_name = ALL_PILOT_ENTRIES[0]
    profile = plistlib.loads(make_combined_profile(
        row, authority, catalog[first_key]["host"], first_name, catalog=catalog))
    certificate, template = profile["PayloadContent"]

    def stable(kind):
        return str(uuid.uuid5(uuid.NAMESPACE_URL,
            "https://tolf.is/ios/anyconnect/" + row["id"] + "/all-pilot/" + kind)).upper()

    prefix = "is.tolf.anyconnect.ios.allpilot." + row["id"].replace("-", "") + "."
    cert_uuid = stable("certificate")
    certificate.update(
        PayloadIdentifier=prefix + "identity",
        PayloadUUID=cert_uuid,
        PayloadDisplayName="TOLF AnyConnect certificate",
    )
    vpns = []
    for key, city in ALL_PILOT_ENTRIES:
        name = "TOLF " + city
        vpn = {
            **template,
            "PayloadIdentifier": prefix + "vpn." + key,
            "PayloadUUID": stable("vpn/" + key),
            "PayloadDisplayName": name,
            "UserDefinedName": name,
            "VPN": {
                **template["VPN"],
                "RemoteAddress": catalog[key]["host"],
                "PayloadCertificateUUID": cert_uuid,
                "OnDemandEnabled": 0,
            },
        }
        if key in on_demand:
            vpn["VPN"].update(OnDemandEnabled=1, OnDemandUserOverrideDisabled=0,
                              OnDemandRules=[{"Action": "Connect"}])
        if renew_vpns:
            # Replace only the four VPN entries, never the outer profile or identity.
            fresh = uuid.uuid4()
            vpn["PayloadIdentifier"] = prefix + "vpn." + key + "." + fresh.hex
            vpn["PayloadUUID"] = str(fresh).upper()
            vpn["VPN"].pop("OnDemandUserOverrideDisabled", None)
        vpns.append(vpn)

    profile.update(
        PayloadIdentifier=prefix + "config",
        PayloadUUID=stable("profile"),
        PayloadDisplayName="TOLF AnyConnect — four servers",
        PayloadDescription=("Connect On Demand: " + ", ".join(city for key, city in ALL_PILOT_ENTRIES if key in on_demand)
                            if on_demand else "One device certificate and four VPN connections. Automatic connection is disabled."),
        PayloadContent=[certificate, *vpns],
    )
    return plistlib.dumps(profile, fmt=plistlib.FMT_XML, sort_keys=False)


def register_combined_test(app, authenticate, record, authority, database, enabled_nodes, catalog=None):
    """Authenticated token issuance, short-lived unauthenticated Safari download."""
    catalog = catalog or LEGACY
    import datetime as dt
    import hashlib
    import re
    import secrets
    import sqlite3

    from contextlib import closing
    from fastapi import HTTPException, Request
    from fastapi.responses import JSONResponse, Response

    create_table = """
    CREATE TABLE IF NOT EXISTS oc_combined_pilot_grants (
        token_hash BLOB PRIMARY KEY,
        device_id TEXT NOT NULL,
        user_id TEXT NOT NULL,
        ingress TEXT NOT NULL,
        expires_at TEXT NOT NULL,
        download_count INTEGER NOT NULL DEFAULT 0
    )
    """
    with closing(sqlite3.connect(database, timeout=20)) as con, con:
        con.execute(create_table)

    def is_valid_row(con, token):
        if not re.fullmatch(r"[A-Za-z0-9_-]{43}", token):
            raise HTTPException(404, "Profile not found")
        now = dt.datetime.now(dt.timezone.utc).isoformat()
        con.row_factory = sqlite3.Row
        row = con.execute("""
            SELECT d.*, g.ingress FROM oc_combined_pilot_grants g
            JOIN oc_devices d ON d.id=g.device_id AND d.user_id=g.user_id
            JOIN users u ON u.id=g.user_id
            WHERE g.token_hash=? AND g.expires_at>?
              AND g.download_count<4
              AND d.state='active' AND d.expires_at>?
        """, (hashlib.sha256(token.encode()).digest(), now, now)).fetchone()
        if row is None:
            raise HTTPException(410, "Profile link expired or no longer valid")
        if row["ingress"] not in enabled_nodes:
            raise HTTPException(410, "Entry point no longer enabled")
        return row

    @app.get("/oc/access/devices/{device_id}/ios.mobileconfig")
    def download_ios_profile(device_id: str, request: Request, ingress: str = "moscow", buttons: bool = False):
        # A direct HTTPS link from vpn.tolf.is; no bearer token or PKCS12 file
        # ever appears in the URL. The active TOLF session authorizes download.
        user = authenticate(request)
        if ingress not in enabled_nodes:
            raise HTTPException(400, "Entry point not enabled")
        row = record(user, device_id, True)
        selected_catalog = request_catalog(catalog, request)
        name = selected_catalog[ingress]["name"]
        host = selected_catalog[ingress]["host"]
        if buttons and ingress not in (*LEGACY, "us"):
            raise HTTPException(400, "WebClip buttons for this node are not prepared")
        unsigned = make_combined_profile(row, authority, host, name, production=True, include_buttons=buttons, catalog=selected_catalog)
        # Signing uses the same TOLF signing authority as iOS IKEv2 and DNS profiles.
        from tolf_profiles import _sign_apple_profile
        signed = _sign_apple_profile(unsigned)
        return Response(signed, media_type="application/x-apple-aspen-config", headers={
            "Cache-Control": "private, no-store, no-transform",
            "Content-Disposition": 'attachment; filename="TOLF-AnyConnect.mobileconfig"',
            "Referrer-Policy": "no-referrer",
            "X-Content-Type-Options": "nosniff",
        })


    @app.post("/oc/access/devices/{device_id}/ios-on-demand")
    async def set_ios_on_demand(device_id: str, request: Request):
        user = authenticate(request, True)
        row = record(user, device_id, True)
        if not demand_pilot(user, row["id"], database):
            raise HTTPException(404, "Device not found")
        try:
            data = await request.json()
        except ValueError:
            raise HTTPException(400, "Invalid selection")
        if not valid_demand(data):
            raise HTTPException(400, "Invalid selection")
        save_demand(row["id"], data)
        return JSONResponse({"saved": True}, headers={"Cache-Control": "private, no-store"})


    @app.get("/oc/access/devices/{device_id}/ios-all.mobileconfig")
    def download_all_ios_pilot(device_id: str, request: Request, on_demand: str = ""):
        user = authenticate(request)
        row = record(user, device_id, True)
        if any(key not in enabled_nodes for key, _ in ALL_PILOT_ENTRIES):
            raise HTTPException(409, "All four entry points must be enabled")
        selected_catalog = request_catalog(catalog, request)
        cities = set(on_demand.split(",")) if on_demand else set()
        if cities.difference(dict(ALL_PILOT_ENTRIES)):
            raise HTTPException(400, "Invalid On Demand city")
        unsigned = make_all_ingress_pilot(
            row, authority, selected_catalog, cities,
            renew_vpns=demand_pilot(user, row["id"], database),
        )
        from tolf_profiles import _sign_apple_profile
        return Response(_sign_apple_profile(unsigned), media_type="application/x-apple-aspen-config", headers={
            "Cache-Control": "private, no-store, no-transform",
            "Content-Disposition": 'attachment; filename="TOLF-AnyConnect-Four-Servers-Test.mobileconfig"',
            "Referrer-Policy": "no-referrer",
            "X-Content-Type-Options": "nosniff",
        })


    @app.get("/oc/access/devices/{device_id}/shortcuts/{mode}.shortcut")
    def download_ios_shortcut(device_id: str, mode: str, request: Request, ingress: str = "moscow"):
        user = authenticate(request)
        if ingress not in enabled_nodes or mode not in ("on", "off", "control"):
            raise HTTPException(400, "Unsupported shortcut or entry point")
        row = record(user, device_id, True)
        from tolf_oc_shortcuts import signed_shortcut, vpn_name
        name = vpn_name(row, catalog[ingress]["name"])
        try:
            signed = signed_shortcut(name, mode)
        except Exception:
            raise HTTPException(503, "Shortcut signing temporarily unavailable") from None
        return Response(signed, media_type="application/x-apple-shortcut", headers={
            "Cache-Control": "private, no-store, no-transform",
            "Content-Disposition": 'inline; filename="' + (name if mode == "control" else "TOLF-" + mode.upper()) + '.shortcut"',
            "Referrer-Policy": "no-referrer",
            "X-Content-Type-Options": "nosniff",
        })

    @app.post("/oc/access/devices/{device_id}/combined-pilot")
    async def issue_combined_pilot(device_id: str, request: Request):
        # This pilot setup page is served from the same api.tolf.is origin.
        if request.headers.get("origin") != "https://api.tolf.is":
            raise HTTPException(403, "Invalid origin")
        if request.headers.get("content-type", "").split(";")[0].strip().lower() != "application/json":
            raise HTTPException(415, "JSON required")
        data = await request.json()
        if type(data) is not dict or set(data) != {"ingress"}:
            raise HTTPException(400, "Unexpected fields")
        ingress = data["ingress"]
        if ingress not in enabled_nodes:
            raise HTTPException(400, "Entry point not enabled")
        user = authenticate(request)
        device = record(user, device_id, True)
        token = secrets.token_urlsafe(32)
        expires = (dt.datetime.now(dt.timezone.utc) + dt.timedelta(minutes=8)).isoformat()
        with closing(sqlite3.connect(database, timeout=20)) as con, con:
            con.execute("DELETE FROM oc_combined_pilot_grants WHERE device_id=? OR expires_at<=?",
                        (device["id"], dt.datetime.now(dt.timezone.utc).isoformat()))
            con.execute("""
                INSERT INTO oc_combined_pilot_grants
                (token_hash,device_id,user_id,ingress,expires_at,download_count)
                VALUES(?,?,?,?,?,0)
            """, (hashlib.sha256(token.encode()).digest(),
                  device["id"], user, ingress, expires))
        return JSONResponse({
            "url": "https://api.tolf.is/oc/access/combined-pilot/" + token + ".mobileconfig",
            "expiresAt": expires,
            "deviceLabel": device["label"],
            "ingress": ingress,
        }, headers={"Cache-Control": "no-store", "Referrer-Policy": "no-referrer"})

    @app.head("/oc/access/combined-pilot/{token}.mobileconfig")
    def head_combined_pilot(token: str):
        with closing(sqlite3.connect(database, timeout=20)) as con:
            is_valid_row(con, token)
        return Response(headers={
            "Cache-Control": "private, no-store",
            "Content-Type": "application/x-apple-aspen-config",
            "Referrer-Policy": "no-referrer",
            "X-Content-Type-Options": "nosniff",
        })

    @app.get("/oc/access/combined-pilot/{token}.mobileconfig")
    def get_combined_pilot(token: str, request: Request):
        with closing(sqlite3.connect(database, timeout=20)) as con, con:
            con.execute("BEGIN IMMEDIATE")
            row = is_valid_row(con, token)
            con.execute("""
                UPDATE oc_combined_pilot_grants
                SET download_count=download_count+1
                WHERE token_hash=?
            """, (hashlib.sha256(token.encode()).digest(),))
        selected_catalog = request_catalog(catalog, request)
        name = selected_catalog[row["ingress"]]["name"]
        ingress_host = selected_catalog[row["ingress"]]["host"]
        body = make_combined_profile(row, authority, ingress_host, name, catalog=selected_catalog)
        return Response(body, media_type="application/x-apple-aspen-config", headers={
            "Cache-Control": "private, no-store, no-transform",
            "Content-Disposition": 'attachment; filename="TOLF-AnyConnect-Combined-Test.mobileconfig"',
            "Referrer-Policy": "no-referrer",
            "X-Content-Type-Options": "nosniff",
        })
