$ErrorActionPreference = 'Stop'
$secure = Read-Host 'Masukkan kata laluan admin yang Kimi mahu guna' -AsSecureString
$pointer = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)
try {
    $env:QMYY_SETUP_PASSWORD = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($pointer)
    if ([string]::IsNullOrWhiteSpace($env:QMYY_SETUP_PASSWORD)) {
        throw 'Kata laluan diperlukan.'
    }
    node (Join-Path $PSScriptRoot 'setup-local.js')
    if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
} finally {
    [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($pointer)
    Remove-Item Env:QMYY_SETUP_PASSWORD -ErrorAction SilentlyContinue
}
