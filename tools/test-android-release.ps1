param(
    [string]$Apk = 'dist/android/MAV-1.0.0.apk',
    [int]$Port = 5582
)

$ErrorActionPreference = 'Stop'
$root = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$sdk = if ($env:ANDROID_HOME) { $env:ANDROID_HOME } else { Join-Path $root '.m1-tools/sdk' }
$adb = Join-Path $sdk 'platform-tools/adb.exe'
$emulator = Join-Path $sdk 'emulator/emulator.exe'
$avdmanager = Join-Path $sdk 'cmdline-tools/latest/bin/avdmanager.bat'
$apkPath = (Resolve-Path (Join-Path $root $Apk)).Path
$evidence = Join-Path $root 'docs/evidence'
$serial = "emulator-$Port"
$name = 'MAV_Release_' + (Get-Date -Format 'yyyyMMddHHmmss')
$env:ANDROID_AVD_HOME = Join-Path $root '.m1-tools/avd'
$env:ANDROID_USER_HOME = Join-Path $root '.m1-tools/android-user'
New-Item -ItemType Directory -Path $env:ANDROID_AVD_HOME, $env:ANDROID_USER_HOME -Force | Out-Null

function Invoke-MavAdb {
    & $adb -s $serial @args
    if ($LASTEXITCODE -ne 0) { throw "Falló ADB: $args" }
}

if ((& $adb devices) -match [regex]::Escape($serial)) { throw 'El puerto de emulador ya está ocupado.' }
if (Get-NetTCPConnection -LocalPort $Port, ($Port + 1) -State Listen,Established -ErrorAction SilentlyContinue) { throw 'El puerto de emulador ya está ocupado.' }
'no' | & $avdmanager create avd -n $name -k 'system-images;android-36;default;x86_64' -d pixel_5
if ($LASTEXITCODE -ne 0) { throw 'No se pudo crear el emulador aislado.' }

$process = $null
$ownsSerial = $false
try {
    $process = Start-Process -FilePath $emulator -ArgumentList @('-avd', $name, '-port', "$Port", `
        '-no-window', '-no-audio', '-no-boot-anim', '-no-snapshot', '-gpu', 'swiftshader', '-no-metrics') `
        -WindowStyle Hidden -PassThru
    $deadline = (Get-Date).AddMinutes(6)
    do {
        Start-Sleep -Seconds 3
        $boot = (& $adb -s $serial shell getprop sys.boot_completed 2>$null | Out-String).Trim()
        if ($process.HasExited) { throw 'El emulador terminó inesperadamente.' }
    } until ($boot -eq '1' -or (Get-Date) -gt $deadline)
    if ($boot -ne '1') { throw 'El emulador no terminó de arrancar.' }
    $actualName = (Invoke-MavAdb emu avd name | Out-String)
    if ($actualName -notmatch [regex]::Escape($name)) { throw 'El emulador conectado no coincide con el creado.' }
    $ownsSerial = $true
    Invoke-MavAdb shell cmd connectivity airplane-mode enable | Out-Null
    Invoke-MavAdb shell svc wifi disable | Out-Null
    Invoke-MavAdb shell svc data disable | Out-Null
    Start-Sleep -Seconds 3
    $airplane = (Invoke-MavAdb shell settings get global airplane_mode_on | Out-String).Trim()
    $wifi = (Invoke-MavAdb shell settings get global wifi_on | Out-String).Trim()
    $routes = (Invoke-MavAdb shell ip route | Out-String).Trim()
    if ($airplane -ne '1' -or $wifi -ne '0' -or $routes) { throw 'La red del emulador sigue activa.' }
    $install = (Invoke-MavAdb install $apkPath | Out-String).Trim()
    $launch = (Invoke-MavAdb shell am start -W -n 'io.github.nagualjo.mav/.MainActivity' | Out-String).Trim()
    if ($install -notmatch 'Success' -or $launch -notmatch 'Status: ok' -or $launch -notmatch 'LaunchState: COLD') {
        throw 'Falló la instalación o el arranque en frío.'
    }
    Start-Sleep -Seconds 8
    Invoke-MavAdb shell screencap -p /sdcard/mav-release.png | Out-Null
    Invoke-MavAdb pull /sdcard/mav-release.png (Join-Path $evidence 'M16-android-offline.png') | Out-Null
    $api = (Invoke-MavAdb shell getprop ro.build.version.sdk | Out-String).Trim()
    $record = [ordered]@{
        apk = [IO.Path]::GetFileName($apkPath)
        sha256 = (Get-FileHash -LiteralPath $apkPath -Algorithm SHA256).Hash.ToLowerInvariant()
        androidApi = $api
        systemImage = 'android-36/default/x86_64'
        airplaneMode = $airplane
        wifi = $wifi
        routes = $routes
        install = $install
        launch = $launch
        screenshot = 'M16-android-offline.png'
    }
    $record | ConvertTo-Json | Set-Content -LiteralPath (Join-Path $evidence 'M16-android-offline.json') -Encoding utf8
    Write-Output 'La APK se instaló y arrancó en frío sin conexión.'
} finally {
    if ($process -and -not $process.HasExited) {
        if ($ownsSerial) { & $adb -s $serial emu kill 2>$null | Out-Null }
        if (-not $process.WaitForExit(20000)) { Stop-Process -Id $process.Id -Force }
    }
}
