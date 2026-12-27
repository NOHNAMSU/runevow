@echo off
setlocal
set "UE=%USERPROFILE%\Epic Games\UE_5.9\Engine\Binaries\Win64\UnrealEditor.exe"
if not exist "%UE%" set "UE=%ProgramFiles%\Epic Games\UE_5.9\Engine\Binaries\Win64\UnrealEditor.exe"
if not exist "%UE%" (
  echo Open MahotsukaiLab.uproject in UE 5.9 and press Alt+P.
  pause
  exit /b 1
)
start "" "%UE%" "%~dp0MahotsukaiLab.uproject" -MahotsukaiPlay -NoSplash
