$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath (Split-Path -Parent $PSScriptRoot)
$version = '1.0.4402.50'
$hash = 'CE932A5FC2E49A050839434EEC3D31F8FF0B7CB8E2FFCC79CB541B256F4B1F2B'
$cache = Join-Path ([IO.Path]::GetTempPath()) "ChanganBuild-$version"
New-Item -ItemType Directory -Path $cache, 'dist' -Force | Out-Null
$zip = Join-Path $cache 'webview.zip'
if (!(Test-Path -LiteralPath $zip)) {
    Invoke-WebRequest -Uri "https://api.nuget.org/v3-flatcontainer/microsoft.web.webview2/$version/microsoft.web.webview2.$version.nupkg" -OutFile $zip -UseBasicParsing
}
if ((Get-FileHash -LiteralPath $zip -Algorithm SHA256).Hash -ne $hash) { throw 'Invalid WebView2 SDK package' }
$sdk = Join-Path $cache 'sdk'
Expand-Archive -LiteralPath $zip -DestinationPath $sdk -Force
$lib = Join-Path $sdk 'lib\net462'
$native = Join-Path $sdk 'runtimes\win-x64\native\WebView2Loader.dll'
node -e "require('fs').copyFileSync(require('./build.cjs').filename, 'dist/ChanganCity.html')"
if ($LASTEXITCODE) { throw 'HTML copy failed' }
$compiler = Join-Path $env:WINDIR 'Microsoft.NET\Framework64\v4.0.30319\csc.exe'
$opts = @('/nologo','/target:winexe','/platform:x64','/optimize+','/codepage:65001','/win32icon:changan.ico','/out:dist\ChanganCity.exe',
    '/reference:System.Windows.Forms.dll','/reference:System.Drawing.dll','/resource:dist\ChanganCity.html,index.html',
    "/resource:$native,WebView2Loader.dll","/resource:$sdk\LICENSE.txt,LICENSE.txt","/resource:$sdk\NOTICE.txt,NOTICE.txt")
foreach ($dll in 'Microsoft.Web.WebView2.Core.dll','Microsoft.Web.WebView2.WinForms.dll') {
    $opts += "/reference:$lib\$dll"
    $opts += "/resource:$lib\$dll,$dll"
}
& $compiler @opts desktop\ChanganCity.cs
if ($LASTEXITCODE) { throw 'Desktop build failed' }
Get-Item -LiteralPath 'dist/ChanganCity.exe','dist/ChanganCity.html' | Select-Object Name,Length
