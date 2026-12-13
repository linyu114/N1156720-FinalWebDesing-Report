# -*- coding: utf-8 -*-
# 選配本機後端：提供 Page 02 貼上 YouTube 網址抓取 MP3（含即時百分比進度）
# 啟動方式：雙擊 start_music_server.bat（或執行 python server.py）

from http.server import ThreadingHTTPServer, BaseHTTPRequestHandler
import glob
import json
import os
import re
import subprocess
import sys
import threading
import time
from urllib.parse import quote

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MUSIC_DIR = os.path.join(BASE_DIR, "media", "music")
MOVIE_DIR = os.path.join(BASE_DIR, "media", "movie")

# 記錄目前下載進度，供前端 /progress 定時查詢
job = {
    "status": "idle",
    "percent": 0,
    "text": "",
    "title": "",
    "file": "",
    "error": ""
}


def run_download(url, mode, start, end, media_type="audio"):
    global job
    is_video = (media_type == "video")
    target_dir = MOVIE_DIR if is_video else MUSIC_DIR
    rel_prefix = "../media/movie/" if is_video else "../media/music/"
    ext_out = ".mp4" if is_video else ".mp3"
    os.makedirs(target_dir, exist_ok=True)
    stamp = str(int(time.time()))
    tmp_prefix = os.path.join(target_dir, "tmp_" + stamp)

    try:
        # 1. 取得影片標題並清理 Windows 非法檔名字元（強制子程序以 UTF-8 輸出避免中文亂碼）
        utf8_env = os.environ.copy()
        utf8_env["PYTHONUTF8"] = "1"
        utf8_env["PYTHONIOENCODING"] = "utf-8"

        job["percent"] = 5
        job["text"] = "讀取影片資訊..."
        title = ("YouTube 影片_" if is_video else "YouTube 歌曲_") + stamp[-4:]
        try:
            t_res = subprocess.run(
                [sys.executable, "-m", "yt_dlp", "--no-playlist", "--get-title", url],
                capture_output=True, text=True, encoding="utf-8", errors="replace",
                env=utf8_env, timeout=20
            )
            if t_res.returncode == 0 and t_res.stdout.strip():
                title = t_res.stdout.strip().splitlines()[0]
        except Exception:
            pass

        safe_name = re.sub(r'[\\/:*?"<>|]+', '_', title).strip().strip('.')
        if not safe_name:
            safe_name = "yt_" + stamp
        filename = safe_name[:80] + ext_out
        out_path = os.path.join(target_dir, filename)

        # 2. 用 yt-dlp 下載（避免用 --download-sections 讓 ffmpeg 直接連 YouTube 觸發 403）
        job["percent"] = 10
        job["text"] = "開始下載影片..." if is_video else "開始下載音訊..."
        if is_video:
            fmt = "bestvideo[height<=480][ext=mp4]+bestaudio[ext=m4a]/best[height<=480]/best"
        else:
            fmt = "bestaudio[ext=m4a]/bestaudio/best"

        client_tries = [
            [],
            ["--extractor-args", "youtube:player_client=android"],
            ["--extractor-args", "youtube:player_client=tv"]
        ]
        tmp_file = ""
        for extra_args in client_tries:
            for tf in glob.glob(tmp_prefix + ".*"):
                try:
                    os.remove(tf)
                except Exception:
                    pass

            dl_cmd = [
                sys.executable, "-m", "yt_dlp",
                "--newline", "--no-playlist", "--no-part",
                "-f", fmt,
                "-o", tmp_prefix + ".%(ext)s"
            ]
            if is_video:
                dl_cmd += ["--merge-output-format", "mp4"]
            dl_cmd += extra_args + [url]

            proc = subprocess.Popen(
                dl_cmd, stdout=subprocess.PIPE, stderr=subprocess.STDOUT,
                text=True, encoding="utf-8", errors="replace"
            )
            for line in proc.stdout:
                m = re.search(r"\[download\]\s+(\d+(?:\.\d+)?)%", line)
                if m:
                    dl_pct = float(m.group(1))
                    job["percent"] = int(10 + dl_pct * 0.75)
                    job["text"] = "下載影片中..." if is_video else "下載音訊中..."
            proc.wait()

            tmp_files = glob.glob(tmp_prefix + ".*")
            if proc.returncode == 0 and tmp_files:
                tmp_file = tmp_files[0]
                break

        if not tmp_file:
            job["status"] = "error"
            job["error"] = "目前無法下載這支影片（可能受版權或來源限制），建議換其他網址或改用「本機匯入」功能。"
            return

        # 3. 用本機 ffmpeg 轉檔與裁切（在本機裁切絕不會遇到 YouTube 403）
        job["percent"] = 90
        job["text"] = "正在轉檔與裁切 MP4..." if is_video else "正在轉檔與裁切 MP3..."
        ff_cmd = ["ffmpeg", "-y", "-i", tmp_file]
        if mode == "range":
            ff_cmd += ["-ss", start, "-to", end]
        if is_video:
            ff_cmd += ["-c:v", "libx264", "-preset", "veryfast", "-c:a", "aac", "-movflags", "+faststart", out_path]
        else:
            ff_cmd += ["-vn", "-acodec", "libmp3lame", "-q:a", "4", out_path]

        ff_res = subprocess.run(
            ff_cmd, capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=180
        )
        if ff_res.returncode != 0 or not os.path.exists(out_path):
            job["status"] = "error"
            job["error"] = "轉檔失敗，請確認時間格式是否正確，或改用「本機匯入」功能。"
            return

        job["percent"] = 100
        job["text"] = "下載完成！已自動匯入片單並開始播放。" if is_video else "下載完成！已自動匯入歌單並開始播放。"
        job["title"] = title
        job["file"] = rel_prefix + quote(filename)
        job["status"] = "done"

    except Exception:
        job["status"] = "error"
        job["error"] = "抓取過程發生異常，請稍後再試或改用「本機匯入」功能。"
    finally:
        for tf in glob.glob(tmp_prefix + ".*"):
            try:
                os.remove(tf)
            except Exception:
                pass


class MusicHandler(BaseHTTPRequestHandler):
    def send_json(self, code, data):
        body = json.dumps(data, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.end_headers()
        self.wfile.write(body)

    def log_message(self, format, *args):
        # 避免 /progress 每秒洗版終端機，只顯示主要請求
        if "/progress" not in (args[0] if args else ""):
            super().log_message(format, *args)

    def do_OPTIONS(self):
        self.send_json(200, {"ok": True})

    def do_GET(self):
        if self.path == "/ping":
            self.send_json(200, {"ok": True, "msg": "ready"})
        elif self.path == "/progress":
            self.send_json(200, job)
        else:
            self.send_json(404, {"ok": False})

    def do_POST(self):
        global job
        if self.path != "/download":
            self.send_json(404, {"ok": False, "error": "找不到路徑"})
            return

        if job["status"] == "running":
            self.send_json(400, {"ok": False, "error": "目前已有歌曲正在下載中，請稍候"})
            return

        length = int(self.headers.get("Content-Length", 0))
        raw = self.rfile.read(length).decode("utf-8")
        try:
            req = json.loads(raw)
        except Exception:
            self.send_json(400, {"ok": False, "error": "資料格式錯誤"})
            return

        url = (req.get("url") or "").strip()
        mode = req.get("mode", "range")
        start = (req.get("start") or "0:00").strip()
        end = (req.get("end") or "0:30").strip()
        media_type = req.get("media_type", "audio")

        if not (url.startswith("http://") or url.startswith("https://")):
            self.send_json(400, {"ok": False, "error": "請輸入正確的 http/https 網址"})
            return

        if mode == "range":
            if not re.match(r"^\d{1,2}:\d{2}$", start) or not re.match(r"^\d{1,2}:\d{2}$", end):
                self.send_json(400, {"ok": False, "error": "時間格式請輸入如 0:00 到 0:30"})
                return

        job = {
            "status": "running",
            "percent": 2,
            "text": "準備開始...",
            "title": "",
            "file": "",
            "error": ""
        }
        t = threading.Thread(target=run_download, args=(url, mode, start, end, media_type), daemon=True)
        t.start()
        self.send_json(200, {"ok": True})


if __name__ == "__main__":
    print("本機抓媒體服務已啟動：http://127.0.0.1:5000")
    print("請保持此視窗開啟，即可在 Page 02 抓音樂 / Page 05 抓影片（按 Ctrl+C 結束）")
    server = ThreadingHTTPServer(("127.0.0.1", 5000), MusicHandler)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\n已安全停止本機抓媒體服務，感謝使用！")
    finally:
        server.server_close()
