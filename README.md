# MAV · Matrix Algebra Verifier

**Exact Mathematics. Interactive Learning.**

We are designing MAV as an offline-first learning laboratory for 3×3 rational matrices, inspired by the UNED +25 mathematics syllabus. We aim to make determinants, cofactors, adjugates and inverses visible step by step.

## Project status

The exact Python and JavaScript matrix engines and the first visual laboratory are implemented. Android and Windows packaging trials have been verified locally. Guided learning features and distributable releases remain future work.

## Using the laboratory

Open [web/index.html](web/index.html) directly in a modern browser with BigInt support. The page works from `file://` with its local files kept together.

1. Edit the nine coefficients using integers or fractions such as `-3/4`.
2. Select **Calcular resultados** to view the determinant, adjugate and inverse. Editing marks the previous results as out of date.
3. Load **No simétrica** or **Singular** for an example. **Limpiar** clears the fields and **Restaurar** reloads the last example.

A singular matrix retains its adjugate and displays an explanation of why the inverse does not exist. Invalid entries are identified beside their fields. Long values and matrices scroll horizontally without splitting digits. Visible hints appear when content overflows, and keyboard users can focus the scroll regions and use the arrow keys.

![MAV laboratory on desktop](docs/evidence/M7-desktop.png)

[Mobile view](docs/evidence/M7-mobile.png), [singular state](docs/evidence/M7-singular.png) and [validation error](docs/evidence/M7-error.png) use the built-in examples. The long-value case is shown on [desktop](docs/evidence/M7-long-desktop.png) and at [320 px](docs/evidence/M7-long-mobile.png).

### Browser and accessibility checks

From the project root in PowerShell

```powershell
npm.cmd --prefix tools/browser-audit ci
npm.cmd --prefix tools/browser-audit run browser:install
npm.cmd --prefix tools/browser-audit test
npm.cmd --prefix tools/browser-audit run capture:m7
```

Playwright checks desktop and mobile Chromium, keyboard navigation, narrow layouts, 200% text, reduced motion and local offline opening. axe runs against the calculated, singular and invalid states. The tool is a development dependency under MPL-2.0. These checks do not replace testing with screen readers or physical devices. The browser audit reported no npm advisories. The packaging development tree reported 12 moderate advisories and no high or critical advisories. See [the dependency audit](docs/DEPENDENCY-AUDIT.md).

[Android evidence](docs/evidence/M7-correction-android-offline.json) records a cold launch on an offline Android 16 emulator. [Windows evidence](docs/evidence/M7-correction-windows-offline.json) records the unsigned portable EXE with external access blocked for the application. The APK uses a debug signature. See [PROGRESS.md](PROGRESS.md) for the verification scope.

## Planned delivery

- Windows portable executable with an embedded runtime
- Android APK with bundled assets
- Static GitHub Pages application with offline caching after the first complete visit

The desktop and Android packages are intended to work offline from their first launch after distribution. The web version requires an initial visit to download its assets.

## Project links

- [GitHub repository](https://github.com/nagualjo/mav-matrix-algebra-verifier)
- [Planned GitHub Pages demo](https://nagualjo.github.io/mav-matrix-algebra-verifier/)

The Pages demo will be available after its deployment milestone.

## Engineering

The three targets share local web resources and an exact JavaScript matrix engine. A separate Python library using `fractions.Fraction` provides independent verification.

- [Architecture and roadmap](ARCHITECTURE.md)
- [Architecture decision record](docs/ADR-001.md)
- [Agent instructions](AGENTS.md)
- [Current progress](PROGRESS.md)
- [M0 work order](docs/work-orders/M0-continuity.md)
- [M1 work order](docs/work-orders/M1-android-packaging.md)
- [Milestone publishing workflow](docs/GITHUB-WORKFLOW.md)
- [Browser testing](docs/BROWSER-TESTING.md)
- [Dependency audit](docs/DEPENDENCY-AUDIT.md)
- [M2 work order](docs/work-orders/M2-windows-packaging.md)

## Local development

### Python reference engine

We use Python 3.11 or newer and `fractions.Fraction` for exact determinants. The Laplace row index starts at zero. From the project root in PowerShell

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements-dev.txt
.\.venv\Scripts\python.exe -m pytest
.\.venv\Scripts\python.exe -m mypy --strict src
```

```python
from fractions import Fraction
from src.matrix_engine import determinant_laplace, determinant_sarrus

matrix = [[Fraction(1, 2), 0, 0], [0, 2, 0], [0, 0, 3]]
assert determinant_sarrus(matrix) == determinant_laplace(matrix, row=1) == 3
```

We also expose `minor_matrix`, `minor_determinant`, `cofactor`, `adjugate` and `inverse`. The inverse raises `SingularMatrixError` for a singular matrix. The adjugate remains available for singular inputs.

```python
from fractions import Fraction
from src.matrix_engine import inverse

matrix = [[1, 2, 0], [0, 1, 1], [2, 0, 1]]
assert inverse(matrix)[0][1] == Fraction(-2, 5)
```

### JavaScript fractions

We use immutable `BigInt` fractions in the browser and Node. Parse user input as a string. Coefficients supplied as JavaScript `Number` values are rejected.

```javascript
const { Fraction } = require("./web/js/fraction.js");
const result = Fraction.parse("-3/4").add(Fraction.parse("2/3"));
console.log(result.toString()); // -1/12
```

In the browser, the class is available as `MAV.Fraction`. The `test:m5` npm script verifies reduction, arithmetic and invalid input handling.

### JavaScript matrix engine

The local engine supports Node and the browser. It computes 3×3 determinants by Sarrus or Laplace, minors, cofactors, the adjugate and the inverse with exact fractions. Row and column indices start at zero.

```javascript
const matrix = require("./web/js/matrix.js");
const a = [["1", "2", "0"], ["0", "1", "1"], ["2", "0", "1"]];
console.log(matrix.determinantSarrus(a).toString()); // 5
console.log(matrix.determinantLaplace(a, 2).toString()); // 5
console.log(matrix.inverse(a)[0][1].toString()); // -2/5
```

In the browser, use `MAV.matrix` after loading `fraction.js` and `matrix.js`. Coefficients may be `Fraction`, rational strings or `BigInt`. JavaScript `Number` coefficients and invalid shapes or indices are rejected. Inverting a singular matrix throws `SingularMatrixError` with code `SINGULAR_MATRIX`. Its adjugate remains available.

Run the shared oracle, reference and browser checks from the project root

```powershell
npm.cmd run test:m6
.\.venv\Scripts\python.exe -m pytest -q
.\.venv\Scripts\python.exe -m mypy --strict src
npm.cmd --prefix tools/browser-audit test
```

[Shared cases](tests/fixtures/matrix-cases.json) are generated by the independent permutation expansion in `tools/generate_matrix_cases.py`. Run `python tools/generate_matrix_cases.py` to print the canonical JSON. The [M6 order](docs/work-orders/M6-javascript-matrix.md) and [progress record](PROGRESS.md) describe the verification scope.

### Windows trial

Install Node.js 24 or newer, then run the commands below from the project root in PowerShell. The build creates a portable, unsigned EXE under `dist/windows/`.

```powershell
npm.cmd ci --no-audit --no-fund
npm.cmd run test:m2
npm.cmd run desktop:build
Set-Location tools/browser-audit
npm.cmd ci
npm.cmd run browser:install
npm.cmd run desktop:smoke
```

The desktop trial bundles local web resources. It blocks external navigation and requests. The smoke test runs the packaged EXE with network access restricted and checks the exact result.

### Android trial

Use Node.js 24 or newer and a JDK. The verified environment used Node.js 26.14.0, npm 11.21.3 and JDK 23.0.1. Capacitor 9.2.0 uses Android SDK platform 37.0 and Gradle 9.8.2 with Android Gradle Plugin 9.4.1.

Install the official [Android command-line tools](https://developer.android.com/studio#command-tools) under `.m1-tools/sdk/cmdline-tools/latest` so that `bin` and `lib` are inside `latest`. The Windows tools used for M1 were 24.0.0, downloaded from [Google](https://dl.google.com/android/repository/commandlinetools-win-17093898_latest.zip). The catalog SHA-1 was `967ec3b35648fec8bb5720e2745b04073767a1ce`. Review the [Android SDK license](https://developer.android.com/studio/terms) before installing SDK packages.

From the project root in PowerShell, set the JDK path to your installation. These variables apply to the current shell.

```powershell
$root = (Get-Location).Path
$env:JAVA_HOME = 'C:\Program Files\Java\jdk-23'
$env:ANDROID_HOME = Join-Path $root '.m1-tools/sdk'
$env:ANDROID_SDK_ROOT = $env:ANDROID_HOME
$env:ANDROID_USER_HOME = Join-Path $root '.m1-tools/android-user'
$env:ANDROID_AVD_HOME = Join-Path $root '.m1-tools/avd'
$env:GRADLE_USER_HOME = Join-Path $root '.m1-tools/gradle'
$env:NPM_CONFIG_CACHE = Join-Path $root '.m1-tools/npm-cache'
$env:TEMP = Join-Path $root '.m1-tools/tmp'
$env:TMP = $env:TEMP
$homeDir = Join-Path $root '.m1-tools/home'
New-Item -ItemType Directory -Force -Path $env:TEMP, $homeDir | Out-Null
$env:JAVA_TOOL_OPTIONS = '-Duser.home="' + $homeDir.Replace('\','/') + '"'
```

Install the SDK packages under the local SDK after reviewing the applicable terms. The build uses Build Tools 36.0.0.

```powershell
$sdkCli = Join-Path $env:ANDROID_HOME 'cmdline-tools/latest/bin/android.exe'
& $sdkCli --no-metrics "--sdk=$env:ANDROID_HOME" sdk install 'platforms/android-37.0'
& $sdkCli --no-metrics "--sdk=$env:ANDROID_HOME" sdk install 'build-tools/36.0.0'
```

Reinstall the locked dependencies, test the page, sync assets and build the debug APK.

```powershell
npm.cmd ci --ignore-scripts --no-audit --no-fund
npm.cmd run test:m1
npm.cmd run android:sync
Push-Location android
.\gradlew.bat --no-daemon assembleDebug --console=plain '-Pandroid.builder.sdkDownload=false'
Pop-Location
Get-FileHash android/app/build/outputs/apk/debug/app-debug.apk -Algorithm SHA256
```

The APK and signing key remain local and are excluded from Git. The debug APK is at `android/app/build/outputs/apk/debug/app-debug.apk`.

### Offline emulator check

For a fresh, project-owned AVD, install the optional test tools. Review any license prompts before accepting them.

```powershell
& $sdkCli --no-metrics "--sdk=$env:ANDROID_HOME" sdk install 'platform-tools'
& $sdkCli --no-metrics "--sdk=$env:ANDROID_HOME" sdk install 'emulator'
& $sdkCli --no-metrics "--sdk=$env:ANDROID_HOME" sdk install 'system-images/android-36/default/x86_64'
New-Item -ItemType Directory -Force -Path $env:ANDROID_AVD_HOME | Out-Null
$avd = Join-Path $env:ANDROID_AVD_HOME 'MAV_M1_API36.avd'
if (Test-Path $avd) { throw 'AVD already exists. Choose a new name for a first-launch test.' }
$avdManager = Join-Path $env:ANDROID_HOME 'cmdline-tools/latest/bin/avdmanager.bat'
@('no') | & $avdManager create avd -n MAV_M1_API36 -k 'system-images;android-36;default;x86_64' -p $avd -d pixel_5
```

Start only the new AVD on unused ports. The following command runs in its own terminal.

```powershell
& (Join-Path $env:ANDROID_HOME 'emulator/emulator.exe') -avd MAV_M1_API36 -no-window -no-audio -no-boot-anim -no-snapshot -no-metrics -gpu swiftshader -port 5580
```

In a second shell with the same environment, confirm the AVD name and that MAV is absent. Then disable networking before installing and opening the APK.

```powershell
$adb = Join-Path $env:ANDROID_HOME 'platform-tools/adb.exe'
$device = 'emulator-5580'
$name = (& $adb -s $device emu avd name | Out-String)
if ($name -notmatch 'MAV_M1_API36') { throw 'Unexpected AVD' }
$installed = (& $adb -s $device shell pm path io.github.nagualjo.mav 2>$null | Out-String)
if ($installed -match 'package:') { throw 'MAV is already installed. Use a fresh AVD.' }
& $adb -s $device shell cmd connectivity airplane-mode enable
& $adb -s $device shell svc wifi disable
& $adb -s $device shell svc data disable
& $adb -s $device shell settings get global airplane_mode_on
& $adb -s $device shell settings get global wifi_on
& $adb -s $device install android/app/build/outputs/apk/debug/app-debug.apk
& $adb -s $device shell am start -W -n io.github.nagualjo.mav/.MainActivity
```

Expect airplane mode `1`, Wi-Fi `0` and the laboratory with determinant `5` for its initial example. Do not overwrite an existing installation for a first-launch test. [M1 evidence](docs/evidence/M1-webview.json) and the [offline screenshot](docs/evidence/M1-android-offline.png) record the verified run.


Reference exam PDFs are kept locally and excluded from Git. Published exercises will be original. MAV is an independent learning project and is not affiliated with UNED.
