# Build a per-user installer. Pass -UseExistingBuild to wrap an already published binary.
param([switch]$UseExistingBuild)
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$cache = Join-Path ([IO.Path]::GetTempPath()) 'ChanganSetup-6.7.3'
New-Item -ItemType Directory -Path $cache -Force | Out-Null

function Get-PinnedFile([string]$Url, [string]$Path, [string]$Sha256) {
    if (!(Test-Path -LiteralPath $Path) -or (Get-FileHash -LiteralPath $Path -Algorithm SHA256).Hash -ne $Sha256) {
        Invoke-WebRequest -Uri $Url -OutFile $Path -UseBasicParsing
        if ((Get-FileHash -LiteralPath $Path -Algorithm SHA256).Hash -ne $Sha256) {
            throw "SHA-256 mismatch for $Path"
        }
    }
}

Push-Location -LiteralPath $root
try {
    if (!$UseExistingBuild) { & "$PSScriptRoot\build.ps1" }
    foreach ($file in 'dist\ChanganCity.exe','dist\ChanganCity.html') {
        if (!(Test-Path -LiteralPath $file -PathType Leaf)) { throw "Missing game file $file" }
    }
    $zip = Join-Path $cache 'inno.zip'
    Get-PinnedFile 'https://api.nuget.org/v3-flatcontainer/tools.innosetup/6.7.3/tools.innosetup.6.7.3.nupkg' $zip 'F780898E402FF80612CC8D9FCB8C6E02932BD1CB4C900FFDAA31F9341CFB49F4'
    Expand-Archive -LiteralPath $zip -DestinationPath "$cache\inno" -Force
    Get-PinnedFile 'https://raw.githubusercontent.com/jrsoftware/issrc/6ef32198ef1f7b7b375cd4b6b90896c2a58eb4c2/Files/Languages/ChineseSimplified.isl' "$cache\ChineseSimplified.isl" 'E0B0B350E2245F3C5E65586DFE43D574F6E7F06F2261149ABA284954B3FC9A8D'

    # Microsoft updates the Evergreen bootstrapper in place. Validate the publisher on every build.
    $webview = Join-Path $cache 'MicrosoftEdgeWebView2Setup.exe'
    Invoke-WebRequest -Uri 'https://go.microsoft.com/fwlink/p/?LinkId=2124703' -OutFile $webview -UseBasicParsing
    $sig = Get-AuthenticodeSignature -LiteralPath $webview
    if ($sig.Status -ne 'Valid' -or $sig.SignerCertificate.Subject -notmatch '(^|,\s*)CN=Microsoft Corporation(,|$)') {
        throw 'The WebView2 bootstrapper does not have a valid Microsoft signature.'
    }
    & "$cache\inno\tools\ISCC.exe" "/DDeps=$cache" /Q desktop\setup.iss
    if ($LASTEXITCODE) { throw 'Installer compilation failed' }
    $installer = Get-Item -LiteralPath 'dist\ChanganCity-Setup.exe'
    $hash = (Get-FileHash -LiteralPath $installer.FullName -Algorithm SHA256).Hash.ToLowerInvariant()
    ($hash + '  ' + $installer.Name) | Set-Content -LiteralPath ($installer.FullName + '.sha256') -Encoding ASCII
    $installer | Select-Object Name, Length, @{Name='SHA256'; Expression={$hash}}
} finally {
    Pop-Location
}
