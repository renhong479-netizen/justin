@echo off
chcp 65001 >nul 2>&1
title AI 电商图生成器
cd /d "%~dp0"

echo.
echo   🎨  AI 电商图生成器
echo   ========================
echo.
echo   当前目录: %CD%
echo.

echo   [1/3] 检查环境...
node -v 2>&1
if %errorlevel% neq 0 (
    echo   ❌ 找不到 Node.js！请确认已安装 Node.js
    echo   📍 下载地址: https://nodejs.org
    pause
    exit /b 1
)
echo   ✅ Node.js 已就绪
echo.

echo   [2/3] 检查配置...
if not exist ".env" (
    if exist ".env.example" (
        copy /y .env.example .env >nul
        echo   ✅ 已自动创建 .env
    ) else (
        echo   ❌ 缺少 .env 配置文件
        pause
        exit /b 1
    )
)
if not exist "node_modules" (
    echo   📦 首次运行，安装依赖中...
    call npm install
)
echo   ✅ 配置检查完成
echo.

echo   [3/3] 启动服务...
echo   ========================
echo   📍 http://localhost:5173
echo   ⚠️  关闭此窗口将停止服务
echo   ========================
echo.

call npm run dev
pause
