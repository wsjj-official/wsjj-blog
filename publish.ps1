# 一键发布文章：本地构建校验 → 提交 → 推送（EdgeOne 自动构建上线）
# 用法：
#   .\publish.ps1
#   .\publish.ps1 -Message "新增文章：某某某"
#   .\publish.ps1 -NoPush        # 只提交不推送

param(
    [string]$Message = "",
    [switch]$NoPush
)

$repo = "E:\hugo\project\wsjj-blog"
$hugo = "E:\hugo\hugo.exe"

Set-Location $repo
$env:GIT_TERMINAL_PROMPT = "0"

Write-Host "==> 1/4 检查工作区" -ForegroundColor Cyan
$changed = git status --porcelain
if (-not $changed) {
    Write-Host "没有需要提交的改动。" -ForegroundColor Yellow
    exit 0
}
$changed | ForEach-Object { Write-Host "    $_" }

Write-Host "==> 2/4 本地构建校验" -ForegroundColor Cyan
$out = & $hugo --gc --cleanDestinationDir 2>&1 | ForEach-Object { "$_" }
$code = $LASTEXITCODE
$errs = $out | Select-String -Pattern "ERROR"
if ($code -ne 0 -or $errs) {
    Write-Host "构建失败，先修好再发布：" -ForegroundColor Red
    $errs | ForEach-Object { Write-Host "    $($_.Line)" -ForegroundColor Red }
    exit 1
}
$out | Select-String -Pattern "Pages|Total in" | ForEach-Object { Write-Host "    $($_.Line)" }
Write-Host "    构建通过 ✅" -ForegroundColor Green

Write-Host "==> 3/4 提交" -ForegroundColor Cyan
if (-not $Message) {
    $files = ($changed | ForEach-Object { ($_ -replace '^\s*\S+\s+', '') }) -join ", "
    $Message = "更新内容：$files"
}
git add -A 2>$null
git commit -m $Message 2>$null | Out-Null
Write-Host "    $Message" -ForegroundColor Green

if ($NoPush) {
    Write-Host "==> 已提交，未推送（-NoPush）" -ForegroundColor Yellow
    exit 0
}

Write-Host "==> 4/4 推送到 GitHub（触发 EdgeOne 部署）" -ForegroundColor Cyan
$ok = $false
for ($i = 1; $i -le 3; $i++) {
    git push origin main 2>$null | Out-Null
    if ($LASTEXITCODE -eq 0) { $ok = $true; break }
    Write-Host "    第 $i 次推送失败，重试…" -ForegroundColor Yellow
    Start-Sleep -Seconds 3
}
if ($ok) {
    git fetch origin --quiet 2>$null
    $local = (git rev-parse HEAD).Trim()
    $remote = (git rev-parse origin/main).Trim()
    if ($local -ne $remote) { $ok = $false }
}
if (-not $ok) {
    Write-Host "推送未完成，请检查网络/代理后重试。" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "已推送 ✅  等 1~2 分钟 EdgeOne 构建完成即可访问" -ForegroundColor Green
Write-Host "线上地址：https://www.wsjj.top" -ForegroundColor Green
Write-Host "部署记录：EdgeOne 控制台 → Makers → 项目 → 部署记录" -ForegroundColor DarkGray
