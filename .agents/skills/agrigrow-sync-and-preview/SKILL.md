---
name: agrigrow-sync-and-preview
description: >-
  Use when finishing edits to the AgriGrow Nakhon Phanom web app: syncing files to the mirror
  folders, committing with GitHub Desktop's bundled git, and previewing locally for browser checks.
---

# AgriGrow: sync, commit and preview

Repo: `C:\Users\sirph\OneDrive\Documents\GitHub\agrigrow-nakhon-phanom`
Live site: Vercel deploys `github.com/tae222/agrigrow-nakhon-phanom1` (branch `main`).
Shell is Windows PowerShell 5.1: chain with `;`, never `&&`.

## 1. Sync mirror copies
Copy `index.html`, `styles.css` and `*.js` from the repo to each mirror that exists:
- `C:\Users\sirph\OneDrive\Desktop\gay`
- `C:\Users\sirph\OneDrive\Desktop\tae\agrigrow_nakhon_phanom_modular`
- `C:\Users\sirph\OneDrive\สิ่งที่แนบมา\gyu`

Guard every copy with `Test-Path`; `Desktop\gay` has been missing before and the copy errors out.

## 2. Commit (never push)
`git` is not on PATH. Find GitHub Desktop's copy first, since the version folder can change:
```powershell
$git = (Get-ChildItem "$env:LOCALAPPDATA\GitHubDesktop\app-*\resources\app\git\cmd\git.exe" |
        Sort-Object FullName -Descending | Select-Object -First 1).FullName
Set-Location "C:\Users\sirph\OneDrive\Documents\GitHub\agrigrow-nakhon-phanom"
& $git add -A; & $git commit -m "<message>"; & $git status -sb
```
Check the output shows `ahead 1`, then tell the user to press "Push origin" in GitHub Desktop.

## 3. Check the JS
`node` is not installed, so `node --check` fails. Instead run the page in a browser (step 4).
Counting `(` and `)` is unreliable because comments such as `// 1)` add extra `)`.

## 4. Local preview for the browser subagent
The browser subagent cannot open `file:` URLs, and `python -m http.server` did not start here.
Serve the repo with a small `System.Net.HttpListener` script on `http://localhost:8765/`
(map `/` to `index.html`; set content types for html, js, css, jpg, png).
Run it as a daemon, then confirm it responds before delegating:
```powershell
(Invoke-WebRequest http://localhost:8765/farm-3d.js -UseBasicParsing).Content.Length
```
Give the subagent the `http://localhost:8765/index.html` URL. If it reports a webview timeout,
ask the user to reload the browser pane. Do not keep retrying.
