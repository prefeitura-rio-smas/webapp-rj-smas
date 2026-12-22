@echo off
title Servidor DEV - SMAS-Rio
set PATH=C:\laragon\bin\nodejs\node-v22;%PATH%
set NODE_OPTIONS=--experimental-sqlite
cd /d C:\code\webapp-rj-smas
echo Servidor em http://localhost:3000 (nao feche esta janela)
node node_modules\next\dist\bin\next dev
echo.
echo O servidor encerrou. Codigo: %ERRORLEVEL%
pause
