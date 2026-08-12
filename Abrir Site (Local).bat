@echo off
cd /d "%~dp0"
title Espaco Primavera - Site Local

where node >nul 2>nul
if errorlevel 1 (
  echo O Node.js nao esta instalado neste computador.
  echo Baixe e instale em: https://nodejs.org
  pause
  exit /b 1
)

if not exist "node_modules" (
  echo Preparando o site pela primeira vez, aguarde...
  call npm install
)

echo Abrindo o site em http://localhost:5173 ...
start "" http://localhost:5173
call npm run dev
