Write-Host ""
Write-Host "  🎨  AI 电商图生成器" -ForegroundColor Cyan
Write-Host "  ========================"
Write-Host ""

Set-Location $PSScriptRoot

# Check Node.js
Write-Host "  [1/3] 检查环境..." -ForegroundColor Gray
try {
    $nodeVersion = & node -v 2>&1
    Write-Host "  ✅ Node.js $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "  ❌ 找不到 Node.js！请确认已安装" -ForegroundColor Red
    Write-Host "  📍 https://nodejs.org"
    Read-Host "按回车退出"
    exit 1
}

# Check .env
Write-Host "  [2/3] 检查配置..." -ForegroundColor Gray
if (-not (Test-Path ".env")) {
    if (Test-Path ".env.example") {
        Copy-Item ".env.example" ".env"
        Write-Host "  ✅ 已从 .env.example 创建 .env" -ForegroundColor Green
    } else {
        Write-Host "  ❌ 缺少 .env 配置文件" -ForegroundColor Red
        Read-Host "按回车退出"
        exit 1
    }
}

# Install deps if needed
if (-not (Test-Path "node_modules")) {
    Write-Host "  📦 首次运行，安装依赖中..." -ForegroundColor Yellow
    & npm install
}

Write-Host "  ✅ 配置检查完成" -ForegroundColor Green
Write-Host ""

# Start
Write-Host "  [3/3] 启动服务..." -ForegroundColor Gray
Write-Host "  ========================" -ForegroundColor DarkGray
Write-Host "  📍 http://localhost:5173" -ForegroundColor Cyan
Write-Host "  ⚠️  关闭此窗口将停止服务" -ForegroundColor DarkYellow
Write-Host "  ========================" -ForegroundColor DarkGray
Write-Host ""

& npm run dev
Read-Host
