@echo off
setlocal
title Cermin HP AutoRank
rem OBS mencari jendela dengan nama ini. Kalau diganti, pilih ulang jendelanya di Window Capture.
set "NAMA=AutoRank-Y36"
set "PESAN="

where scrcpy >nul 2>nul
if errorlevel 1 (
  echo scrcpy belum terpasang. Buka Terminal, jalankan: winget install Genymobile.scrcpy
  pause
  exit /b 1
)
tasklist /fi "windowtitle eq %NAMA%" 2>nul | find /i "scrcpy" >nul
if not errorlevel 1 (
  echo Cermin HP sudah menyala.
  timeout /t 4 >nul
  exit /b 0
)
call adb start-server >nul 2>nul

:hp
call adb -d get-state 2>&1 | find /i "unauthorized" >nul
if not errorlevel 1 (
  call :bilang "Buka kunci HP, lalu pilih Izinkan di pesan USB debugging."
  timeout /t 2 >nul
  goto hp
)
call adb -d get-state 2>nul | find "device" >nul
if errorlevel 1 (
  call :bilang "HP belum terbaca. Colok kabel USB dan nyalakan USB debugging."
  timeout /t 2 >nul
  goto hp
)

rem Seluruh layar HP ikut tampil di OBS, jadi tunggu sampai game yang terbuka, bukan chat.
:game
call adb -d shell dumpsys activity activities 2>nul | findstr /i "ResumedActivity" | findstr /i "mobile.legends mobilelegends mlbb" >nul
if not errorlevel 1 goto mulai
call adb -d get-state 2>nul | find "device" >nul
if errorlevel 1 goto hp
call :bilang "Buka Mobile Legends di HP. Cermin menyala sendiri. Tekan L kalau mau langsung menyala."
choice /c LT /n /t 2 /d T >nul
if errorlevel 2 goto game

:mulai
call :bilang "Cermin menyala. Biarkan jendela ini terbuka selama live. Notifikasi HP ikut terlihat."
call scrcpy -d --window-title=%NAMA% --no-audio --max-size=1600 --max-fps=30 --stay-awake
if errorlevel 2 (
  call :bilang "HP terputus. Cek kabelnya, nanti menyala lagi sendiri."
  timeout /t 2 >nul
  goto hp
)
if errorlevel 1 (
  echo Cermin gagal menyala. Pesan di atas menjelaskan sebabnya.
  pause
  exit /b 1
)
exit /b 0

:bilang
if "%PESAN%"=="%~1" exit /b
set "PESAN=%~1"
echo %~1
exit /b
