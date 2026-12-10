@echo off
title Abayas Vente - Site
cd /d "%~dp0"
where npm >nul 2>nul || (echo Installez Node.js 18+ : https://nodejs.org/ & pause & exit /b 1)
if not exist node_modules call npm install --no-audit --no-fund
if not exist .env.local copy .env.example .env.local >nul
echo Le backend doit tourner sur http://127.0.0.1:8000
call npm run dev
