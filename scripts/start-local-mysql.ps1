$ErrorActionPreference = "Stop"

$runtimeRoot = Resolve-Path (Join-Path $PSScriptRoot "..\..\.runtime")
$mysqlHome = Join-Path $runtimeRoot "mysql-8.4.9-winx64"
$mysqlBin = Join-Path $mysqlHome "bin\mysql.exe"
$mysqldBin = Join-Path $mysqlHome "bin\mysqld.exe"
$iniPath = Join-Path $runtimeRoot "my.ini"
$logDir = Join-Path $runtimeRoot "logs"
$outLog = Join-Path $logDir "mysqld.out.log"
$errLog = Join-Path $logDir "mysqld.proc.err.log"

if (!(Test-Path $mysqldBin)) {
  throw "MySQL runtime was not found at $mysqlHome"
}

New-Item -ItemType Directory -Force -Path $logDir | Out-Null

$listener = Get-NetTCPConnection -State Listen -ErrorAction SilentlyContinue |
  Where-Object { $_.LocalAddress -eq "127.0.0.1" -and $_.LocalPort -eq 3306 }

if (!$listener) {
  Start-Process `
    -FilePath $mysqldBin `
    -ArgumentList @("--defaults-file=$iniPath") `
    -WorkingDirectory $mysqlHome `
    -RedirectStandardOutput $outLog `
    -RedirectStandardError $errLog `
    -WindowStyle Hidden

  for ($i = 1; $i -le 30; $i++) {
    $listener = Get-NetTCPConnection -State Listen -ErrorAction SilentlyContinue |
      Where-Object { $_.LocalAddress -eq "127.0.0.1" -and $_.LocalPort -eq 3306 }

    if ($listener) {
      break
    }

    Start-Sleep -Seconds 1
  }
}

if (!$listener) {
  throw "MySQL did not start. Check $logDir for logs."
}

& $mysqlBin `
  --host=127.0.0.1 `
  --port=3306 `
  --user=root `
  --execute="CREATE DATABASE IF NOT EXISTS mini_dataworks DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci; CREATE USER IF NOT EXISTS 'mini_dataworks'@'127.0.0.1' IDENTIFIED BY 'mini_dataworks_pwd'; CREATE USER IF NOT EXISTS 'mini_dataworks'@'localhost' IDENTIFIED BY 'mini_dataworks_pwd'; GRANT ALL PRIVILEGES ON mini_dataworks.* TO 'mini_dataworks'@'127.0.0.1'; GRANT ALL PRIVILEGES ON mini_dataworks.* TO 'mini_dataworks'@'localhost'; FLUSH PRIVILEGES;"

Write-Host "MySQL is running at 127.0.0.1:3306"
