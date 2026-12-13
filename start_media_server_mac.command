#!/bin/bash
# Mac 專用：本機多媒體抓取服務環境檢查與啟動
cd "$(dirname "$0")"

echo "=================================================="
echo "  Python 抓媒體環境檢查 (Mac)"
echo "=================================================="
echo ""

# 1. 檢查 python3
if ! command -v python3 >/dev/null 2>&1; then
  echo "[偵測結果] 您的 Mac 尚未安裝 Python 3。"
  read -p "是否同意透過 Homebrew 自動安裝 Python 3？(Y/N): " ans_py
  if [[ "$ans_py" == "Y" || "$ans_py" == "y" ]]; then
    if ! command -v brew >/dev/null 2>&1; then
      echo "[提示] 未偵測到 Homebrew，請先至 https://brew.sh 安裝 Homebrew 或至 python.org 安裝 Python 3。"
      echo "您仍可直接於網頁使用免後端的「本機匯入」功能。"
      exit 1
    fi
    brew install python
    echo "[完成] Python 3 已經安裝好了！"
  else
    echo "已取消安裝。您仍可直接於網頁使用「本機匯入」功能。"
    exit 0
  fi
fi
echo "[OK] 已偵測到 Python 3。"

# 2. 檢查 yt-dlp
if ! python3 -m yt_dlp --version >/dev/null 2>&1; then
  echo "[偵測結果] 尚未安裝抓媒體套件 yt-dlp。"
  read -p "是否同意自動安裝 yt-dlp？(Y/N): " ans_yt
  if [[ "$ans_yt" == "Y" || "$ans_yt" == "y" ]]; then
    python3 -m pip install --user yt-dlp || python3 -m pip install --break-system-packages yt-dlp
    echo "[完成] yt-dlp 已經安裝好了！"
  else
    echo "已取消安裝。"
    exit 0
  fi
fi
echo "[OK] 已偵測到 yt-dlp。"

# 3. 檢查 ffmpeg
if ! command -v ffmpeg >/dev/null 2>&1; then
  echo "[偵測結果] 尚未安裝轉檔工具 ffmpeg。"
  read -p "是否同意透過 Homebrew 自動安裝 ffmpeg？(Y/N): " ans_ff
  if [[ "$ans_ff" == "Y" || "$ans_ff" == "y" ]]; then
    if ! command -v brew >/dev/null 2>&1; then
      echo "[提示] 未偵測到 Homebrew，請先至 https://brew.sh 安裝 Homebrew 後再執行。"
      exit 1
    fi
    brew install ffmpeg
    echo "[完成] ffmpeg 已經安裝好了！"
  else
    echo "已取消安裝。"
    exit 0
  fi
fi
echo "[OK] 已偵測到 ffmpeg。"

echo ""
echo "所有必要工具都已經安裝好了！正在啟動本機抓媒體服務..."
python3 server.py
