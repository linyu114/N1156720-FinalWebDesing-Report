@echo off
chcp 65001 >nul
title 本機多媒體抓取服務 - 環境檢查與啟動

echo ==================================================
echo   Python 抓媒體環境檢查（Page 02 音樂 / Page 05 影片）
echo ==================================================
echo.

:check_python
python --version >nul 2>&1
if not errorlevel 1 goto ok_python
echo [偵測結果] 您的電腦尚未安裝 Python。
set /p ans_py=是否同意透過 Windows winget 自動安裝 Python？(Y/N): 
if /i "%ans_py%"=="Y" goto install_python
echo 已取消安裝。您仍可直接於網頁使用「本機匯入」功能。
pause
exit /b

:install_python
echo 正在為您安裝 Python，請稍候...
winget install -e --id Python.Python.3.12 --accept-package-agreements --accept-source-agreements
echo.
echo [完成] Python 已經安裝好了！請關閉本視窗後「重新雙擊」本檔案以套用環境變數。
pause
exit /b

:ok_python
echo [OK] 已偵測到 Python。

:check_ytdlp
python -m yt_dlp --version >nul 2>&1
if not errorlevel 1 goto ok_ytdlp
echo [偵測結果] 尚未安裝抓媒體套件 yt-dlp。
set /p ans_yt=是否同意自動安裝 yt-dlp？(Y/N): 
if /i "%ans_yt%"=="Y" goto install_ytdlp
echo 已取消安裝。
pause
exit /b

:install_ytdlp
echo 正在安裝 yt-dlp...
python -m pip install yt-dlp
echo [完成] yt-dlp 已經安裝好了！

:ok_ytdlp
echo [OK] 已偵測到 yt-dlp。

:check_ffmpeg
ffmpeg -version >nul 2>&1
if not errorlevel 1 goto ok_ffmpeg
echo [偵測結果] 尚未安裝轉檔工具 ffmpeg（剪輯秒數與轉 MP3 需要）。
set /p ans_ff=是否同意透過 winget 自動安裝 ffmpeg？(Y/N): 
if /i "%ans_ff%"=="Y" goto install_ffmpeg
echo 已取消安裝。
pause
exit /b

:install_ffmpeg
echo 正在安裝 ffmpeg，請稍候...
winget install -e --id Gyan.FFmpeg --accept-package-agreements --accept-source-agreements
echo.
echo [完成] ffmpeg 已經安裝好了！請關閉本視窗後「重新雙擊」本檔案以套用環境變數。
pause
exit /b

:ok_ffmpeg
echo [OK] 已偵測到 ffmpeg。

echo.
echo 所有必要工具都已經安裝好了！正在啟動本機抓媒體服務...
echo （啟動後請回到網頁按「重新偵測連線」，貼上網址即可自動下載並匯入）
echo.
python "%~dp0server.py"
pause
