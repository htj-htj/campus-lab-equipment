param(
    [string]$BaseUrl = "http://localhost:8082/campus-lab-equipment"
)

# 部署后验证脚本：健康检查 + 未登录拦截 + 登录页可访问
# 使用：powershell -ExecutionPolicy Bypass -File .\deploy\verify.ps1 -BaseUrl http://localhost:8082/campus-lab-equipment

$ErrorActionPreference = "Stop"
$failed = 0

function Pass($msg) { Write-Host "[PASS] $msg" -ForegroundColor Green }
function Fail($msg) { Write-Host "[FAIL] $msg" -ForegroundColor Red; $script:failed++ }

Write-Host "验证目标: $BaseUrl"

# 1. 健康检查
try {
    $health = Invoke-WebRequest -Uri "$BaseUrl/health" -UseBasicParsing -TimeoutSec 10
    if ($health.StatusCode -eq 200 -and $health.Content -match '"status":"UP"') {
        Pass "健康检查 /health 返回 200 且 status=UP"
        Write-Host "       $($health.Content)"
    } else {
        Fail "健康检查状态异常: $($health.StatusCode) $($health.Content)"
    }
} catch {
    Fail "健康检查请求失败: $($_.Exception.Message)"
}

# 2. 未登录访问受保护页面应 302 到 /login
try {
    $request = [System.Net.HttpWebRequest]::Create("$BaseUrl/equipment")
    $request.AllowAutoRedirect = $false
    $request.Method = "GET"
    try {
        $response = $request.GetResponse()
    } catch [System.Net.WebException] {
        $response = $_.Exception.Response
    }
    $code = if ($response) { [int]$response.StatusCode } else { 0 }
    $location = if ($response) { $response.Headers["Location"] } else { "" }
    if ($response) { $response.Close() }
    if ($code -eq 302 -and $location -match "/login") {
        Pass "未登录访问 /equipment 被重定向到登录页"
    } else {
        Fail "未登录访问 /equipment 期望 302 -> /login，实际 $code -> $location"
    }
} catch {
    Fail "未登录拦截检查失败: $($_.Exception.Message)"
}

# 3. 登录页可访问且包含表单
try {
    $login = Invoke-WebRequest -Uri "$BaseUrl/login" -UseBasicParsing -TimeoutSec 10
    if ($login.StatusCode -eq 200 -and $login.Content -match 'name="username"' -and $login.Content -match 'name="password"') {
        Pass "登录页可访问且包含用户名/密码表单"
    } else {
        Fail "登录页内容不完整"
    }
} catch {
    Fail "登录页请求失败: $($_.Exception.Message)"
}

if ($failed -eq 0) {
    Write-Host "`n全部检查通过 ($BaseUrl)" -ForegroundColor Green
    exit 0
} else {
    Write-Host "`n存在 $failed 项失败，请按 DEPLOY.md 第 8 节排查" -ForegroundColor Red
    exit 1
}
