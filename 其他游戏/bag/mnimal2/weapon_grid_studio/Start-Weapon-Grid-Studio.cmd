@echo off
chcp 65001 >nul
title 异形武器 4×4 占格规范工坊 · Weapon Grid Studio
cd /d "%~dp0"
echo 正在启动 异形武器 4×4 占格规范工坊 (http://127.0.0.1:4180/)...
node server.cjs --open
pause
