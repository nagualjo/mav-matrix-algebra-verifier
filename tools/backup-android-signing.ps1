param(
    [Parameter(Mandatory = $true)][string]$Destination,
    [string]$SigningDirectory = '',
    [Security.SecureString]$BackupPassword
)

$ErrorActionPreference = 'Stop'
$root = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
if (-not $SigningDirectory) { $SigningDirectory = Join-Path $root '.m1-tools/release-signing' }
$source = Join-Path (Resolve-Path -LiteralPath $SigningDirectory).Path 'mav-release.p12'
$secret = Join-Path (Resolve-Path -LiteralPath $SigningDirectory).Path 'password.dpapi'
$destinationPath = [IO.Path]::GetFullPath($Destination)
$parent = (Resolve-Path -LiteralPath ([IO.Path]::GetDirectoryName($destinationPath))).Path
if ($parent.Equals($root, [StringComparison]::OrdinalIgnoreCase) -or
    $parent.StartsWith($root + [IO.Path]::DirectorySeparatorChar, [StringComparison]::OrdinalIgnoreCase)) {
    throw 'Elige una carpeta privada fuera del proyecto.'
}
if (Test-Path -LiteralPath $destinationPath) { throw 'El destino ya existe. No se sobrescribirá.' }
if (-not (Test-Path -LiteralPath $source) -or -not (Test-Path -LiteralPath $secret)) { throw 'Falta el material de firma local.' }
$keytool = if ($env:JAVA_HOME) { Join-Path $env:JAVA_HOME 'bin/keytool.exe' } else {
    $line = (& java -XshowSettings:properties -version 2>&1 | Out-String) -split "`n" | Where-Object { $_ -match '^\s*java.home\s*=' } | Select-Object -First 1
    if (-not $line) { throw 'No se encontró un JDK con keytool.' }
    Join-Path (($line -split '=', 2)[1].Trim()) 'bin/keytool.exe'
}
if (-not (Test-Path -LiteralPath $keytool)) { throw 'No se encontró keytool.' }

function Convert-MavSecureString([Security.SecureString]$Value) {
    $pointer = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($Value)
    try { [Runtime.InteropServices.Marshal]::PtrToStringBSTR($pointer) }
    finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($pointer) }
}

$sourceSecure = $null
$confirm = $null
try {
    $sourceSecure = (Get-Content -LiteralPath $secret -Raw).Trim() | ConvertTo-SecureString
    if (-not $BackupPassword) {
        $BackupPassword = Read-Host 'Contraseña privada para la copia' -AsSecureString
        $confirm = Read-Host 'Repite la contraseña' -AsSecureString
        if ((Convert-MavSecureString $BackupPassword) -cne (Convert-MavSecureString $confirm)) { throw 'Las contraseñas no coinciden.' }
    }
    if ($BackupPassword.Length -lt 16) { throw 'Usa una contraseña de al menos 16 caracteres.' }
    $env:MAV_SOURCE_PASSWORD = Convert-MavSecureString $sourceSecure
    $env:MAV_BACKUP_PASSWORD = Convert-MavSecureString $BackupPassword
    & $keytool -importkeystore '-srckeystore' $source '-srcstoretype' PKCS12 `
        '-srcstorepass:env' MAV_SOURCE_PASSWORD '-srckeypass:env' MAV_SOURCE_PASSWORD '-srcalias' mav-release `
        '-destkeystore' $destinationPath '-deststoretype' PKCS12 '-deststorepass:env' MAV_BACKUP_PASSWORD `
        '-destkeypass:env' MAV_BACKUP_PASSWORD '-destalias' mav-release '-noprompt'
    if ($LASTEXITCODE -ne 0) { throw 'No se pudo exportar la copia.' }
    $original = (& $keytool -exportcert -rfc -keystore $source '-storepass:env' MAV_SOURCE_PASSWORD -alias mav-release | Out-String).Trim()
    if ($LASTEXITCODE -ne 0) { throw 'No se pudo verificar el certificado original.' }
    $backup = (& $keytool -exportcert -rfc -keystore $destinationPath '-storepass:env' MAV_BACKUP_PASSWORD -alias mav-release | Out-String).Trim()
    if ($LASTEXITCODE -ne 0 -or -not $original -or $original -cne $backup) { throw 'La copia no coincide con el certificado original.' }
    Write-Output 'Copia cifrada creada y certificado verificado. Guarda la contraseña en tu gestor privado.'
} finally {
    Remove-Item Env:MAV_SOURCE_PASSWORD,Env:MAV_BACKUP_PASSWORD -ErrorAction SilentlyContinue
    if ($sourceSecure) { $sourceSecure.Dispose() }
    if ($confirm) { $confirm.Dispose() }
}
