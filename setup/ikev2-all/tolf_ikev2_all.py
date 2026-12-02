"""Authenticated four-entry Apple profile using the existing node provisioners."""
import hashlib
import json
import plistlib
import secrets
import uuid

from fastapi import HTTPException, Request

import tolf_profiles as profiles

CITIES = {"riga": "Riga", "moscow": "Moscow", "us": "New York", "spb": "Saint Petersburg"}


def assemble(uid, username, modes, options, provision):
    prefix = "is.tolf.ikev2.all." + uuid.UUID(uid).hex
    identifiers = lambda suffix: str(uuid.uuid5(uuid.NAMESPACE_URL, prefix + suffix)).upper()
    vpns = []
    for city, name in CITIES.items():
        local_id = modes[city]
        data = provision("profile", uid, city, local_id)
        if (data.get("username") != username or data.get("server") != city
                or data.get("localId") != local_id or not profiles._valid_secret(data.get("password"))):
            raise HTTPException(502, "Inconsistent IKEv2 provisioning response")
        settings = dict(options, profileName="", onDemandEnabled=False, onDemandRules=[])
        if city in ("us", "spb"):
            identity = "tolf-mobile-" + uuid.UUID(uid).hex + "-" + local_id + ".tolf.is"
            if data.get("authenticationId") != identity:
                raise HTTPException(502, "Invalid IKEv2 authentication identity")
            settings["_authenticationId"] = identity
        ids = {"VPN_IDENTIFIER": prefix + "." + city, "VPN_UUID": identifiers(city),
               "PROFILE_IDENTIFIER": prefix, "PROFILE_UUID": identifiers("profile")}
        _, raw = profiles._build_profile(username, data["password"], city, local_id, "ios", ids, settings)
        profile = plistlib.loads(raw)
        vpn, = profile["PayloadContent"]
        vpn["UserDefinedName"] = vpn["PayloadDisplayName"] = "TOLF IKEv2 — " + name
        vpn["IKEv2"].pop("OnDemandRules", None)
        vpns.append(vpn)
    profile.update(PayloadContent=vpns, PayloadDisplayName="TOLF IKEv2 — 4 servers",
                   PayloadDescription=", ".join(CITIES.values()))
    return plistlib.dumps(profile, sort_keys=False)


def install(app, ns):
    @app.get("/vpn/ikev2-all/options")
    def options():
        return {"localIds": {city: list(profiles.ROUTING[city]) for city in CITIES}}

    @app.post("/vpn/ikev2-all")
    def combined(request: Request, payload: dict):
        uid = ns["authenticated_user_id"](request)
        modes = payload.get("localIds")
        if payload.get("platform") != "ios" or not isinstance(modes, dict) or set(modes) != set(CITIES):
            raise HTTPException(400, "Four iOS IKEv2 entries required")
        language = ns["requested_language"](payload)
        options = ns["requested_profile_options"](payload, "ios")
        with ns["tolf_promos"].account_operation(ns["DB"], uid):
            row = ns["vpn_record"](uid)
            if not row:
                raise HTTPException(404, "VPN access not configured")
            for city in CITIES:
                ns["requested_server"](uid, {"server": city})
                if ns["requested_local_id"](city, {"localId": modes[city]}) != modes[city]:
                    raise HTTPException(400, "Invalid Local ID")
            raw = assemble(uid, row[0], modes, options, ns["provision_on_riga"])
            signed = profiles._sign_apple_profile(raw)
            profiles.initialize()
            token = secrets.token_urlsafe(12)
            ext, mime = profiles.DELIVERY["ios"]
            file = profiles.PROFILE_DIR / (token + ext)
            meta = profiles.PROFILE_DIR / (token + ".json")
            if file.exists() or meta.exists():
                raise HTTPException(503, "Retry profile generation")
            now = profiles.utc_now()
            metadata = dict(platform="ios", language=language, profileExtension=ext, profileMime=mime,
                            profile="TOLF IKEv2 — 4 servers", profileId=plistlib.loads(raw)["PayloadUUID"],
                            server=", ".join(CITIES.values()), remoteId=", ".join(profiles.HOSTS[c] for c in CITIES),
                            localId=", ".join(f"{CITIES[c]}: {modes[c] or '—'}" for c in CITIES),
                            username=row[0], routing=" / ".join(modes[c] or "—" for c in CITIES),
                            dpd=options.get("dpd", "Medium"), mobike=options.get("mobike", True),
                            issuedAt=profiles.iso(now), expiresAt=profiles.iso(now + profiles.PROFILE_LIFETIME),
                            sha256=hashlib.sha256(signed).hexdigest())
            try:
                profiles._atomic_write(file, signed)
                profiles._atomic_write(meta, json.dumps(metadata, ensure_ascii=False).encode())
            except Exception:
                file.unlink(missing_ok=True)
                meta.unlink(missing_ok=True)
                raise
            return {"profileUrl": profiles.CONFIG_BASE_URL + "/p/" + token}
