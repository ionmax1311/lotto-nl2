# Push to https://github.com/ionmax1311/lotto-nl2
# Run in PowerShell from project folder

$ErrorActionPreference = "Stop"

if (-not (Test-Path .git)) {
    git init
    git add .
    git commit -m "Initial commit: Lucky Day loterij site"
} else {
    git add .
    git status
    $null = git diff --cached --quiet 2>$null; if (-not $?) { git commit -m "Update: Lucky Day site" }
}

$remote = git remote get-url origin 2>$null
if ($remote -ne "https://github.com/ionmax1311/lotto-nl2.git") {
    if ($remote) { git remote remove origin }
    git remote add origin https://github.com/ionmax1311/lotto-nl2.git
}

git branch -M main
git push -u origin main

Write-Host "Done! Site: https://ionmax1311.github.io/lotto-nl2/" -ForegroundColor Green
