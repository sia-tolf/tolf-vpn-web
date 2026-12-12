"""Resolve certificate-based IKE accounting against London device ownership."""
import re
import uuid


def owner_for(con, username, node):
    match=re.fullmatch(r'tolf-win-([0-9a-f]{32})\.tolf\.is',username)
    if match:
        device=str(uuid.UUID(hex=match.group(1)))
        # Keep revoked devices attributable for delayed final reports.
        return con.execute('''SELECT d.user_id FROM windows_devices d
LEFT JOIN windows_device_nodes n ON n.device_id=d.id
LEFT JOIN windows_device_routes r ON r.device_id=d.id
WHERE d.id=? AND (COALESCE(r.server,n.server)=? OR EXISTS (
    SELECT 1 FROM windows_device_points p WHERE p.device_id=d.id AND p.server=?
))''',(device,node,node)).fetchone()
    mobile=re.fullmatch(r'tolf-mobile-([0-9a-f]{32})-(auto|ru|lv|yt)\.tolf\.is',username)
    if mobile:
        if node not in ('us','spb'):return None
        account=str(uuid.UUID(hex=mobile.group(1)))
        table = 'ike_mobile_spb' if node == 'spb' else 'ike_mobile_us'
        return con.execute('SELECT v.user_id FROM vpn_access v JOIN '+table+' m ON m.user_id=v.user_id WHERE v.user_id=?',(account,)).fetchone()
    return con.execute('SELECT user_id FROM vpn_access WHERE vpn_username=?',(username,)).fetchone()
