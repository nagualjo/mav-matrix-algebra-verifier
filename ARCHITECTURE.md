# MAV · Architecture

## Scope

MAV teaches and verifies exact rational 3×3 matrix operations for UNED +25 preparation. The application runs on Windows, Android and the web using one shared interface.

## Components

| Component | Responsibility |
| --- | --- |
| `src/matrix_engine.py` | Independent, strictly typed Python reference engine using Fraction |
| `web/js/fraction.js` | Immutable BigInt fractions, normalization and exact arithmetic |
| `web/js/matrix.js` | Determinants, minors, cofactors, adjugate and inverse |
| `web/js/learning.js` | Pure Sarrus, Laplace and cofactor explanations |
| `web/js/explorer.js` | Pointer, touch and keyboard exploration of matrix cells |
| `web/js/practice.js` | Versioned, seeded question generation and exact answer checking |
| `web/js/stats.js` | Local progress storage and integer-based scoring |
| `web/js/practice-ui.js` | Practice, mock exams, review and progress |
| `web/sw.js` | Versioned offline cache for the hosted PWA |
| `desktop/` | Sandboxed Electron shell for Windows |
| `android/` | Capacitor Android shell and release configuration |

All coefficients and mathematical results remain rational. JavaScript uses BigInt for numerators and denominators. Input indices are zero-based in the engines and one-based in the interface. The adjugate is the transpose of the cofactor matrix. A singular matrix has an adjugate and no inverse.

## Distribution

Windows packages an Electron runtime into a portable x64 executable. Android packages the same web files into a signed APK with no Internet permission. Both can start offline. The web page supports local file opening. On a secure hosted origin, the PWA caches its complete asset set after the first successful visit.

The service worker uses a scope-specific cache and an asset-derived version. Updates wait for the user to apply them. Failed installations leave the active version intact. Other applications’ caches are preserved.

## Verification roadmap

| Milestone | Delivered scope |
| --- | --- |
| M0–M2 | Project foundation, Android shell and Windows shell |
| M3–M6 | Exact Python and JavaScript engines, mathematical fixtures and unit tests |
| M7 | Responsive laboratory and accessible exact result rendering |
| M8–M9 | Cofactor exploration and guided Sarrus/Laplace |
| M10–M13 | Seeded practice, anti-spoiler mode, mock exams and local progress |
| M14 | Installable PWA, offline cache and update handling |
| M15 | Portable Windows release and offline smoke test |
| M16 | Signed Android release and offline cold-launch test |
| M17 | Documentation, automated verification and deployment preparation |
| M18 | Authorized public deployment, release and online/offline verification |

Public Pages deployment and binary releases require the operator’s specific authorization. See [the release guide](docs/RELEASE.md).
