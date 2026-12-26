<#
.SYNOPSIS
  Fully automated turnkey builder for Atlas Quest: World Capitals (.aab for Google Play).

.DESCRIPTION
  Runs everything in one command with zero manual file editing:
  1. Checks/detects JDK 21 & ANDROID_HOME
  2. Installs dependencies, builds web app, and adds Capacitor Android if missing
  3. Writes local .env (when IDs are passed) and updates AndroidManifest.xml with App ID & AD_ID
  4. Installs custom Atlas Quest launcher icons into android\app\src\main\res\mipmap-*
  5. Generates release keystore (if missing) and injects signingConfigs into android\app\build.gradle
  6. Compiles signed android\app\build\outputs\bundle\release\app-release.aab and opens the folder

.EXAMPLE
  powershell -ExecutionPolicy Bypass -File .\scripts\build-release.ps1 `
    -AppId "ca-app-pub-XXXX~YYYY" `
    -BannerId "ca-app-pub-XXXX/AAAA" `
    -InterstitialId "ca-app-pub-XXXX/BBBB" `
    -RewardedId "ca-app-pub-XXXX/CCCC"
#>

param(
  [string]$AppId = "",
  [string]$BannerId = "",
  [string]$InterstitialId = "",
  [string]$RewardedId = "",
  [string]$InterstitialInterval = "2",
  [switch]$AllowTestAds
)

# Use Continue so harmless stderr messages from java/npm/keytool/gradle don't abort in PowerShell 5.1.
# Every critical step checks $LASTEXITCODE explicitly.
$ErrorActionPreference = "Continue"

function Write-Utf8NoBom([string]$Path, [string]$Content) {
  $fullPath = [System.IO.Path]::GetFullPath($Path)
  [System.IO.File]::WriteAllText($fullPath, $Content, (New-Object System.Text.UTF8Encoding($false)))
}

Write-Host "`n=== Atlas Quest: Automated Google Play .aab Builder ===" -ForegroundColor Yellow

# 1. Verify project root
if (-not (Test-Path ".\package.json")) {
  throw "Run this script from the project root folder (where package.json is)."
}

# 2. Detect JDK 21
if (-not $env:JAVA_HOME -or -not (Test-Path "$env:JAVA_HOME\bin\java.exe")) {
  $jdk21 = Get-ChildItem "C:\Program Files\Eclipse Adoptium\jdk-21*" -ErrorAction SilentlyContinue | Select-Object -First 1
  if ($jdk21) {
    $env:JAVA_HOME = $jdk21.FullName
    $env:Path = "$($jdk21.FullName)\bin;$env:Path"
  }
}
$javaVer = (cmd /c "java -version 2>&1" | Select-Object -First 1)
Write-Host "Java: $javaVer" -ForegroundColor Cyan
if ($javaVer -match 'version "25') {
  $jdk21 = Get-ChildItem "C:\Program Files\Eclipse Adoptium\jdk-21*" -ErrorAction SilentlyContinue | Select-Object -First 1
  if ($jdk21) {
    $env:JAVA_HOME = $jdk21.FullName
    $env:Path = "$($jdk21.FullName)\bin;$env:Path"
    Write-Host "Switched session to JDK 21: $env:JAVA_HOME" -ForegroundColor Cyan
  } else {
    throw "Gradle 8.14 requires JDK 21 (found Java 25). Run: winget install EclipseAdoptium.Temurin.21.JDK"
  }
}

# 3. Verify ANDROID_HOME
if (-not $env:ANDROID_HOME) {
  if (Test-Path "C:\Android") {
    $env:ANDROID_HOME = "C:\Android"
  } else {
    throw "ANDROID_HOME is not set. Set ANDROID_HOME (e.g. C:\Android) and retry."
  }
}
Write-Host "ANDROID_HOME: $env:ANDROID_HOME" -ForegroundColor Cyan

# 4. Write local .env if Ad Unit IDs were provided
if ($BannerId -and $InterstitialId -and $RewardedId) {
  $envContent = @"
VITE_ADMOB_TESTING_MODE="false"
VITE_ADMOB_INTERSTITIAL_INTERVAL="$InterstitialInterval"
VITE_ADMOB_BANNER_ID_ANDROID="$BannerId"
VITE_ADMOB_INTERSTITIAL_ID_ANDROID="$InterstitialId"
VITE_ADMOB_REWARDED_ID_ANDROID="$RewardedId"
"@
  Write-Utf8NoBom ".\.env" $envContent
  Write-Host "Wrote local .env with production Android Ad Unit IDs." -ForegroundColor Green
} elseif (-not (Test-Path ".\.env")) {
  if ($AllowTestAds) {
    Write-Warning ".env not found; proceeding with Google Test Ad Unit IDs (-AllowTestAds)."
  } else {
    throw "No .env found and no Ad Unit IDs passed. Pass -AppId, -BannerId, -InterstitialId, -RewardedId (or -AllowTestAds)."
  }
}

# 5. Install node dependencies if missing
if (-not (Test-Path ".\node_modules")) {
  Write-Host "`nInstalling npm packages..." -ForegroundColor Cyan
  npm install --legacy-peer-deps
  if ($LASTEXITCODE -ne 0) { throw "npm install failed." }
}

# 6. Build production web bundle
Write-Host "`nBuilding production web bundle..." -ForegroundColor Cyan
npm run build
if ($LASTEXITCODE -ne 0) { throw "npm run build failed." }

# 7. Ensure Capacitor Android platform is added
if (-not (Test-Path ".\android\gradlew.bat")) {
  Write-Host "`nSetting up Capacitor Android platform..." -ForegroundColor Cyan
  npm install @capacitor/cli @capacitor/android --legacy-peer-deps
  if ($LASTEXITCODE -ne 0) { throw "Failed to install Capacitor Android packages." }
  npx cap add android
  if ($LASTEXITCODE -ne 0) { throw "npx cap add android failed." }
}

# 8. Update AndroidManifest.xml with AdMob App ID & AD_ID permission
$manifestPath = ".\android\app\src\main\AndroidManifest.xml"
$manifest = Get-Content $manifestPath -Raw

if ($AppId) {
  if ($manifest -match "com\.google\.android\.gms\.ads\.APPLICATION_ID") {
    $manifest = $manifest -replace 'android:value="ca-app-pub-[^"]+"', "android:value=`"$AppId`""
  } else {
    $meta = "`r`n        <meta-data android:name=`"com.google.android.gms.ads.APPLICATION_ID`" android:value=`"$AppId`" />`r`n    </application>"
    $manifest = $manifest -replace "</application>", $meta
  }
  Write-Host "Configured AndroidManifest.xml with AdMob App ID." -ForegroundColor Green
} elseif ($manifest -notmatch "com\.google\.android\.gms\.ads\.APPLICATION_ID") {
  throw "Missing com.google.android.gms.ads.APPLICATION_ID in AndroidManifest.xml. Pass -AppId."
}

if (-not $AllowTestAds -and $manifest -match "ca-app-pub-3940256099942544~3347511713") {
  throw "AndroidManifest.xml still has Google's sample TEST App ID. Pass -AppId with your real AdMob App ID."
}

if ($manifest -notmatch "com\.google\.android\.gms\.permission\.AD_ID") {
  $perm = "    <uses-permission android:name=`"com.google.android.gms.permission.AD_ID`" />`r`n</manifest>"
  $manifest = $manifest -replace "</manifest>", $perm
}
Write-Utf8NoBom $manifestPath $manifest

# 9. Copy custom Atlas Quest Android launcher icons into res/mipmap-*
$iconSrc = ".\store-listing\android-icons"
$resDest = ".\android\app\src\main\res"
if (Test-Path $iconSrc) {
  Copy-Item -Path "$iconSrc\mipmap-*" -Destination $resDest -Recurse -Force
  # Ensure adaptive icon background matches midnight navy (#050c1d)
  $bgXmlPath = "$resDest\values\ic_launcher_background.xml"
  if (Test-Path $bgXmlPath) {
    $bgXml = Get-Content $bgXmlPath -Raw
    $bgXml = $bgXml -replace '#[0-9A-Fa-f]{6}', '#050c1d'
    Write-Utf8NoBom $bgXmlPath $bgXml
  }
  Write-Host "Applied custom Atlas Quest launcher icons." -ForegroundColor Green
}

# 10. Sync Capacitor web assets & plugins
Write-Host "`nSyncing Capacitor Android..." -ForegroundColor Cyan
npx cap sync android
if ($LASTEXITCODE -ne 0) { throw "npx cap sync android failed." }

# 11. Generate release keystore if it doesn't exist yet
$keystorePath = ".\android\atlas-quest-release.keystore"
if (-not (Test-Path $keystorePath)) {
  Write-Host "`nCreating release upload keystore (BACK THIS FILE & PASSWORD UP!)..." -ForegroundColor Yellow
  keytool -genkey -v -keystore $keystorePath -alias atlas-quest -keyalg RSA -keysize 2048 -validity 10000
  if ($LASTEXITCODE -ne 0) { throw "keytool failed to create keystore." }
}

# 12. Inject release signingConfigs into android\app\build.gradle automatically (idempotent)
$gradlePath = ".\android\app\build.gradle"
$gradle = Get-Content $gradlePath -Raw
if ($gradle -notmatch "atlas-quest-release\.keystore") {
  if ($gradle -match "buildTypes\s*\{\s*release\s*\{") {
    $replacement = @"
    signingConfigs {
        release {
            storeFile file("../atlas-quest-release.keystore")
            storePassword System.getenv("KEYSTORE_PASSWORD")
            keyAlias "atlas-quest"
            keyPassword System.getenv("KEY_PASSWORD")
        }
    }
    buildTypes {
        release {
            signingConfig signingConfigs.release
"@
    $gradle = $gradle -replace "buildTypes\s*\{\s*release\s*\{", $replacement
    Write-Utf8NoBom $gradlePath $gradle
    Write-Host "Injected release signing config into android\app\build.gradle." -ForegroundColor Green
  } else {
    Write-Warning "Could not locate buildTypes { release { } in android\app\build.gradle. Add signingConfigs manually."
  }
}

# 13. Prompt securely for keystore passwords
if (-not $env:KEYSTORE_PASSWORD) {
  $secureStore = Read-Host "Enter Keystore Password" -AsSecureString
  $env:KEYSTORE_PASSWORD = [Runtime.InteropServices.Marshal]::PtrToStringAuto(
    [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secureStore)
  )
}
if (-not $env:KEY_PASSWORD) {
  $secureKey = Read-Host "Enter Key Password (press Enter if same as Keystore Password)" -AsSecureString
  $enteredKey = [Runtime.InteropServices.Marshal]::PtrToStringAuto(
    [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secureKey)
  )
  $env:KEY_PASSWORD = if ([string]::IsNullOrEmpty($enteredKey)) { $env:KEYSTORE_PASSWORD } else { $enteredKey }
}

# 14. Build signed Android App Bundle (.aab)
Write-Host "`nCompiling signed release .aab..." -ForegroundColor Cyan
Push-Location .\android
try {
  .\gradlew.bat bundleRelease
  if ($LASTEXITCODE -ne 0) { throw "Gradle bundleRelease failed." }
} finally {
  Pop-Location
}

$aabPath = Resolve-Path ".\android\app\build\outputs\bundle\release\app-release.aab"
Write-Host "`nBUILD SUCCESSFUL!" -ForegroundColor Green
Write-Host "Upload this file to Google Play Console:" -ForegroundColor Green
Write-Host "  $aabPath`n" -ForegroundColor White

explorer (Split-Path $aabPath -Parent)
