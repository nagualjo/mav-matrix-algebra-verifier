param([switch]$InitializeKey)

$ErrorActionPreference = 'Stop'
$root = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$signing = Join-Path $root '.m1-tools/release-signing'
$keyStore = Join-Path $signing 'mav-release.p12'
$secretFile = Join-Path $signing 'password.dpapi'
$keytool = if ($env:JAVA_HOME) { Join-Path $env:JAVA_HOME 'bin/keytool.exe' } else {
    $javaHomeLine = (& java -XshowSettings:properties -version 2>&1 | Out-String) -split "`n" | Where-Object { $_ -match '^\s*java.home\s*=' } | Select-Object -First 1
    if (-not $javaHomeLine) { throw 'No se encontró un JDK con keytool.' }
    Join-Path (($javaHomeLine -split '=', 2)[1].Trim()) 'bin/keytool.exe'
}
if (-not (Test-Path -LiteralPath $keytool)) { throw 'No se encontró keytool.' }

try {
    if ($InitializeKey) {
        if ((Test-Path -LiteralPath $keyStore) -or (Test-Path -LiteralPath $secretFile)) {
            throw 'Ya existe material de firma. No se sobrescribirá.'
        }
        New-Item -ItemType Directory -Path $signing -Force | Out-Null
        $identity = [Security.Principal.WindowsIdentity]::GetCurrent().User
        $acl = New-Object Security.AccessControl.DirectorySecurity
        $acl.SetAccessRuleProtection($true, $false)
        foreach ($sid in @($identity, (New-Object Security.Principal.SecurityIdentifier('S-1-5-18')))) {
            $rule = New-Object Security.AccessControl.FileSystemAccessRule($sid, 'FullControl', 'ContainerInherit,ObjectInherit', 'None', 'Allow')
            $acl.AddAccessRule($rule)
        }
        Set-Acl -LiteralPath $signing -AclObject $acl
        $bytes = New-Object byte[] 32
        $rng = [Security.Cryptography.RandomNumberGenerator]::Create()
        try { $rng.GetBytes($bytes) } finally { $rng.Dispose() }
        $password = [Convert]::ToBase64String($bytes)
        [Array]::Clear($bytes, 0, $bytes.Length)
        $secure = ConvertTo-SecureString $password -AsPlainText -Force
        ConvertFrom-SecureString $secure | Set-Content -LiteralPath $secretFile -Encoding ascii
    } else {
        if (-not (Test-Path -LiteralPath $keyStore) -or -not (Test-Path -LiteralPath $secretFile)) {
            throw 'Falta la clave de firma. Usa -InitializeKey solo para la primera creación.'
        }
        $secure = (Get-Content -LiteralPath $secretFile -Raw).Trim() | ConvertTo-SecureString
        $pointer = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)
        try { $password = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($pointer) }
        finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($pointer) }
    }
    $env:MAV_KEYSTORE = $keyStore
    $env:MAV_STORE_PASSWORD = $password
    $env:MAV_KEY_PASSWORD = $password
    $env:MAV_KEY_ALIAS = 'mav-release'
    if ($InitializeKey) {
        & $keytool -genkeypair -storetype PKCS12 -keystore $keyStore -alias $env:MAV_KEY_ALIAS `
            -keyalg RSA -keysize 3072 -validity 10000 -dname 'CN=MAV Release' `
            '-storepass:env' MAV_STORE_PASSWORD '-keypass:env' MAV_KEY_PASSWORD
        if ($LASTEXITCODE -ne 0) { throw 'No se pudo crear la clave de firma.' }
    }
    $sdk = Join-Path $root '.m1-tools/sdk'
    if (-not $env:ANDROID_HOME -and (Test-Path -LiteralPath $sdk)) { $env:ANDROID_HOME = $sdk }
    Push-Location $root
    try {
        & npm.cmd run android:sync
        if ($LASTEXITCODE -ne 0) { throw 'Falló la sincronización Android.' }
        Push-Location (Join-Path $root 'android')
        try {
            & .\gradlew.bat --no-daemon assembleRelease --console=plain '-Pandroid.builder.sdkDownload=false'
            if ($LASTEXITCODE -ne 0) { throw 'Falló la compilación Android.' }
        } finally { Pop-Location }
    } finally { Pop-Location }
} finally {
    foreach ($name in @('MAV_KEYSTORE', 'MAV_STORE_PASSWORD', 'MAV_KEY_PASSWORD', 'MAV_KEY_ALIAS')) {
        Remove-Item -LiteralPath "Env:$name" -ErrorAction SilentlyContinue
    }
    $password = $null
    if ($secure) { $secure.Dispose() }
}
