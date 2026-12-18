# MAV · Project instructions

## Authority

The operator has assigned design, construction and auditing to the current assistant. Work directly in this repository. Builder coordination is no longer required.

The operator has authorized documented commits and pushes of audited code milestones to the existing public repository on `main`. Obtain specific approval for significant architecture changes, costs, Pages deployment, public binary releases and sensitive Git operations. Keep secrets and private examination files out of Git.

## Engineering

- Keep mathematical values exact with Python Fraction and JavaScript BigInt.
- Use the adjugate convention `Adj(A)ij = Cji` and reject inversion when the determinant is zero.
- Keep the engine independent of presentation and share web assets across targets.
- Preserve local offline use, accessible keyboard and touch interactions, and clear validation.
- Regenerate `web/sw.js` with `python tools/build_pwa.py` after changing web assets.

## Verification

Run Python, Node and browser tests for relevant changes. Rebuild and smoke-test affected packages when distribution assets change. Record actual results and limitations in [the quality report](docs/QUALITY-REPORT.md) and [progress](PROGRESS.md).

## Git

Inspect the working tree and remote before publishing. Stage only relevant files, check the staged diff and use descriptive commits. Push normally to `main` and verify the remote revision. Never force-push or commit credentials, signing material, private PDFs, tool caches or build outputs.