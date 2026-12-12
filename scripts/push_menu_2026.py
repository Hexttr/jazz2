"""Записывает меню 2026 в SQLite на сервере. Трогает только jazz2 и ключ app_content."""

from __future__ import annotations

import sys
from pathlib import Path

import paramiko

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))
from deploy_env import apply_deploy_local_env  # noqa: E402
import os

REMOTE_PY = r"""
import json, shutil, sqlite3
from pathlib import Path
import sys
sys.path.insert(0, "/tmp")
from menu_2026 import apply_menu

env_path = Path("/var/www/jazz2-app/.env")
db = "/var/www/jazz2-app/data/app.db"
if env_path.is_file():
    for line in env_path.read_text(encoding="utf-8", errors="replace").splitlines():
        if line.startswith("DATABASE_PATH="):
            val = line.split("=", 1)[1].strip().strip('"').strip("'")
            if val:
                db = val
print("DB", db)
src = Path(db)
if not src.is_file():
    raise SystemExit("database missing")
bak = src.with_name(src.name + ".bak-menu-2026")
shutil.copy2(src, bak)
con = sqlite3.connect(db)
row = con.execute("SELECT value FROM kv WHERE key = ?", ("app_content",)).fetchone()
if not row:
    raise SystemExit("no app_content")
data = json.loads(row[0])
names_before = {d.get("name") for d in data["menu"]["dishes"]}
data["menu"]["dishes"] = apply_menu(data["menu"]["dishes"])
names = {d.get("name") for d in data["menu"]["dishes"]}
for keep in (
    "Кролик в чесночно-сметанном соусе",
    "Горшочек от повара",
    "Форель запеченная с овощами",
    "Мороженое",
):
    if keep not in names:
        raise SystemExit("refusing to drop " + keep)
if "Карпаччо из лосося" in names or "Салат «Дары моря»" in names:
    raise SystemExit("old dishes still present")
if "Помидоры с лакомкой" not in names or "Куриные отбивные с баклажанами и сыром моцареллой" not in names:
    raise SystemExit("new dishes missing")
if "sections" not in data or "hero" not in data["sections"]:
    raise SystemExit("sections missing")
hero = data["sections"]["hero"]
current = hero.get("newYear")
if not isinstance(current, dict):
    hero["newYear"] = {
        "enabled": True,
        "label": "Новогодние корпоративы",
        "dates": "с 15 по 30 декабря",
        "note": "Алкоголь в стоимость не входит — можно привезти свой",
        "button": "Забронировать зал",
        "halls": [
            {"name": "Банкетный зал", "kind": "", "price": "5 000 ₽", "detail": "с гостя, с программой"},
            {"name": "Малый зал", "kind": "", "price": "4 500 ₽", "detail": "с гостя, с программой"},
        ],
    }
else:
    current["enabled"] = True
print("newYear", hero["newYear"].get("enabled"))
con.execute("UPDATE kv SET value = ? WHERE key = ?", (json.dumps(data, ensure_ascii=False), "app_content"))
con.commit()
print("OK", len(names_before), len(names))
"""


def main() -> None:
    apply_deploy_local_env()
    host = os.environ["DEPLOY_HOST"]
    user = os.environ.get("DEPLOY_USER", "root")
    password = os.environ["DEPLOY_PASSWORD"]
    client = paramiko.SSHClient()
    client.set_missing_host_key_policy(paramiko.AutoAddPolicy())
    client.connect(host, username=user, password=password, timeout=30)
    try:
        sftp = client.open_sftp()
        sftp.put(str(ROOT / "scripts" / "menu_2026.py"), "/tmp/menu_2026.py")
        with sftp.file("/tmp/apply_menu_2026_remote.py", "wb") as remote:
            remote.write(REMOTE_PY.encode("utf-8"))
        sftp.close()
        cmd = (
            "systemctl stop jazz2; "
            "python3 /tmp/apply_menu_2026_remote.py; "
            "status=$?; "
            "if [ $status -eq 0 ]; then rm -rf /var/www/jazz2-app/.next/cache /var/www/jazz2-app/.next/server/app/index.html /var/www/jazz2-app/.next/server/app/index.rsc /var/www/jazz2-app/.next/server/app/index.meta; fi; "
            "systemctl start jazz2; "
            "systemctl is-active jazz2; "
            "exit $status"
        )
        _, stdout, stderr = client.exec_command(cmd)
        out = stdout.read().decode("utf-8", "replace")
        err = stderr.read().decode("utf-8", "replace")
        code = stdout.channel.recv_exit_status()
        sys.stdout.buffer.write(out.encode("utf-8", "replace"))
        if err.strip():
            sys.stderr.buffer.write(err.encode("utf-8", "replace"))
        if code != 0:
            sys.exit(code)
    finally:
        client.close()


if __name__ == "__main__":
    main()
