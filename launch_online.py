import os
import re
import shutil
import socket
import subprocess
import sys
import time
import urllib.request
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
TOOLS_DIR = BASE_DIR / "tools"
LOCAL_CLOUDFLARED = TOOLS_DIR / "cloudflared.exe"
DOWNLOAD_URL = "https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-windows-amd64.exe"
PORT = int(os.environ.get("PORT", "3000"))


def is_port_open(port: int) -> bool:
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        s.settimeout(0.5)
        return s.connect_ex(("127.0.0.1", port)) == 0


def find_cloudflared() -> str | None:
    if LOCAL_CLOUDFLARED.exists() and LOCAL_CLOUDFLARED.stat().st_size > 1_000_000:
        return str(LOCAL_CLOUDFLARED)

    found = shutil.which("cloudflared")
    if found:
        return found

    candidates = [
        Path(r"C:\Program Files (x86)\cloudflared\cloudflared.exe"),
        Path(r"C:\Program Files\cloudflared\cloudflared.exe"),
        Path.home() / "AppData" / "Local" / "Microsoft" / "WinGet" / "Links" / "cloudflared.exe",
    ]
    for c in candidates:
        if c.exists():
            return str(c)
    return None


def download_cloudflared() -> str:
    TOOLS_DIR.mkdir(parents=True, exist_ok=True)
    tmp_path = TOOLS_DIR / "cloudflared.exe.tmp"
    print("[提示] 未检测到 cloudflared，正在自动下载官方免安装版（约 35MB，仅首次需要）...")
    print(f"       下载地址: {DOWNLOAD_URL}")
    try:
        req = urllib.request.Request(DOWNLOAD_URL, headers={"User-Agent": "Mozilla/5.0"})
        with urllib.request.urlopen(req, timeout=60) as resp, open(tmp_path, "wb") as out:
            total = int(resp.headers.get("Content-Length") or 0)
            downloaded = 0
            while True:
                chunk = resp.read(1024 * 128)
                if not chunk:
                    break
                out.write(chunk)
                downloaded += len(chunk)
                if total > 0:
                    pct = downloaded * 100 // total
                    mb = downloaded / (1024 * 1024)
                    total_mb = total / (1024 * 1024)
                    print(f"\r       下载进度: {pct:3d}% ({mb:.1f} / {total_mb:.1f} MB)", end="", flush=True)
        print()
        tmp_path.replace(LOCAL_CLOUDFLARED)
        print("[完成] cloudflared 下载成功！")
        return str(LOCAL_CLOUDFLARED)
    except Exception as e:
        if tmp_path.exists():
            tmp_path.unlink(missing_ok=True)
        print(f"\n[错误] 自动下载 cloudflared 失败：{e}")
        print("请检查网络，或手动下载 cloudflared-windows-amd64.exe 并重命名为:")
        print(f"  {LOCAL_CLOUDFLARED}")
        sys.exit(1)


def copy_to_clipboard(text: str) -> bool:
    try:
        subprocess.run(["clip"], input=text.encode("utf-16le"), check=True)
        return True
    except Exception:
        return False


def main() -> None:
    if sys.platform == "win32":
        os.system("chcp 65001 >nul")

    print("=" * 60)
    print("  🧸 贴我头上 · Stuck On Me 异地公网联机启动器")
    print("=" * 60)

    cf_bin = find_cloudflared()
    if not cf_bin:
        cf_bin = download_cloudflared()

    server_proc = None
    if is_port_open(PORT):
        print(f"[1/2] 检测到游戏服务端已在端口 {PORT} 运行，直接复用！")
    else:
        print(f"[1/2] 正在启动游戏服务端 (端口 {PORT})...")
        server_proc = subprocess.Popen(
            [sys.executable, "-u", str(BASE_DIR / "server.py")],
            cwd=str(BASE_DIR),
        )
        for _ in range(25):
            if is_port_open(PORT):
                break
            time.sleep(0.2)
        if not is_port_open(PORT):
            print("[错误] 服务端未能正常启动，请检查报错信息。")
            if server_proc:
                server_proc.terminate()
            sys.exit(1)

    print("[2/2] 正在向 Cloudflare 申请免费公网 HTTPS 联机链接，请稍候几秒...")
    tunnel_proc = subprocess.Popen(
        [cf_bin, "tunnel", "--protocol", "http2", "--url", f"http://127.0.0.1:{PORT}"],
        stdout=subprocess.PIPE,
        stderr=subprocess.STDOUT,
        text=True,
        encoding="utf-8",
        errors="replace",
    )

    url_pattern = re.compile(r"https://[a-zA-Z0-9-]+\.trycloudflare\.com")
    public_url = None
    registered = False

    try:
        assert tunnel_proc.stdout is not None
        for line in tunnel_proc.stdout:
            match = url_pattern.search(line)
            if match and not public_url:
                public_url = match.group(0)
            if "Registered tunnel connection" in line and public_url and not registered:
                registered = True
                copied = copy_to_clipboard(public_url)
                print()
                print("*" * 60)
                print("  🎉 公网联机链接已生成！")
                print(f"  🌐 联机网址: {public_url}")
                if copied:
                    print("  📋 已自动复制到剪贴板！")
                print("  ⚠️  提示：国内无代理手机可能无法直连 trycloudflare.com；")
                print("      如果打不开，推荐使用国内免费内网穿透 cpolar (cpolar.com) 映射 3000 端口！")
                print("  ⚠️  游玩期间请保持本窗口打开，关闭窗口即结束联机")
                print("*" * 60)
                print()
            elif "ERR" in line or "failed" in line.lower():
                print(f"[隧道日志] {line.strip()}")
    except KeyboardInterrupt:
        print("\n正在关闭公网联机与服务端...")
    finally:
        tunnel_proc.terminate()
        if server_proc is not None:
            server_proc.terminate()


if __name__ == "__main__":
    main()
