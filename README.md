# MAV · Matrix Algebra Verifier

**English** · [Español](README.es.md)

🌐 **[Click here to try the MAV web version](https://nagualjo.github.io/mav-matrix-algebra-verifier/)**

**Exact matrix algebra, made visible.**

[![Verify MAV](https://github.com/nagualjo/mav-matrix-algebra-verifier/actions/workflows/verify.yml/badge.svg)](https://github.com/nagualjo/mav-matrix-algebra-verifier/actions/workflows/verify.yml) · [Release 1.0.0](https://github.com/nagualjo/mav-matrix-algebra-verifier/releases/tag/v1.0.0)

MAV is an offline-first learning laboratory for rational 3×3 matrices. We built it for UNED +25 advanced mathematics preparation and to demonstrate a verifiable, cross-platform engineering workflow.

![MAV laboratory](docs/evidence/MAV-laboratory-desktop.png)

## Explore

- Edit a matrix and calculate its determinant, adjugate and inverse using exact fractions.
- Select any adjugate or inverse cell to trace its complementary minor, chessboard sign and transposed index back to the input matrix.
- Follow Sarrus and Laplace step by step, including all three possible Laplace rows.
- Generate reproducible practice at three levels, with three-option questions and a single-answer exam mode that hides the working until verification.
- Run an eight-question mock exam, review answers before submitting and inspect explanations and local progress afterward.

![Cofactor explorer](docs/evidence/MAV-cofactor-explorer.png)

[Guided Laplace](docs/evidence/MAV-guided-laplace.png) · [Mock exam](docs/evidence/MAV-simulation-desktop.png) · [Mobile practice](docs/evidence/MAV-practice-mobile.png) · [Mobile progress](docs/evidence/MAV-progress-mobile.png)

## Run MAV

| Target | How to use it | Offline behavior |
| --- | --- | --- |
| Windows x64 | [Download the portable EXE](https://github.com/nagualjo/mav-matrix-algebra-verifier/releases/download/v1.0.0/MAV-1.0.0-x64.exe) | Works on first launch without a separate runtime |
| Android 8.0+ | [Download the signed APK](https://github.com/nagualjo/mav-matrix-algebra-verifier/releases/download/v1.0.0/MAV-1.0.0.apk) | Bundles all application resources |
| Web | Open [the web entry point](web/index.html) or visit the [GitHub Pages demo](https://nagualjo.github.io/mav-matrix-algebra-verifier/) | Direct local opening works immediately. The hosted PWA needs one complete online visit before offline use |

The interface is in Spanish. Browser installation is available on supported secure origins. Progress stays in the local browser or application profile and does not sync across devices. No account or external service is required.

## Engineering

We share a dependency-free web interface and a BigInt rational engine across all three targets. Electron wraps the Windows app and Capacitor wraps Android. A separate, strictly typed Python engine uses `fractions.Fraction` for independent verification.

We keep the mathematical engine separate from the interface, test deterministic exercises against an independent determinant expansion and verify the actual distributable packages. We also check keyboard and touch interactions, narrow screens, accessibility and service-worker updates.

| Verification | Scope |
| --- | --- |
| Python | pytest and strict mypy |
| JavaScript | Node unit tests and shared mathematical fixtures |
| Browser | Playwright and axe on desktop and mobile Chromium |
| Windows | Portable EXE smoke test with external access blocked |
| Android | Signed release APK, permission inspection and offline cold launch on an Android emulator |

## Develop locally

Requirements for development include Node.js 24+, Python 3.14, a JDK and the Android SDK for Android builds. The application itself does not require these tools.

```powershell
npm.cmd ci
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements-dev.txt
.\.venv\Scripts\python.exe -m pytest -q
.\.venv\Scripts\python.exe -m mypy --strict src
npm.cmd test
python tools/build_pwa.py --check
npm.cmd --prefix tools/browser-audit ci
npm.cmd --prefix tools/browser-audit run browser:install
npm.cmd --prefix tools/browser-audit test
```

After changing web assets, run `python tools/build_pwa.py` and commit the regenerated service worker. The version is derived from the bundled resources. We generate platform icons with `python tools/generate_icons.py`.

For packaging, signing and verification instructions, see [the release guide](docs/RELEASE.md). The Windows build is unsigned unless an Authenticode certificate is configured. Windows may display a warning.

The [release page](https://github.com/nagualjo/mav-matrix-algebra-verifier/releases/tag/v1.0.0) includes SHA-256 checksums for both packages.

## Project notes

- [Architecture and roadmap](ARCHITECTURE.md)
- [Architecture decision record](docs/ADR-001.md)
- [Quality checks](docs/QUALITY-GATES.md)
- [Release and signing guide](docs/RELEASE.md)
- [Verification evidence](docs/QUALITY-REPORT.md)
- [Progress log](PROGRESS.md)

MAV is an independent educational project inspired by the [UNED mathematics syllabus](https://www.uned.es/universidad/inicio/estudios/acceso/cursos/asignatura.html?codAsignatura=00002335). It is not an official UNED product. Private reference examinations are excluded from the repository.
