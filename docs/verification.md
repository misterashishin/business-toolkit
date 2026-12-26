# Verification

Version 3.0.0 contains 241 distinct utilities. The following checks were completed before publishing:

- TypeScript checks and the static production build.
- 156 automated Node tests covering the catalogue, numerical and text engines, input validation and expected outputs.
- A local browser run through all 241 tool forms with synthetic input. All returned successful results; generated PDF, Word, Excel, ZIP, image and JSON files were opened using format-specific readers.
- Desktop and 390px mobile directory inspection, global search, full catalogue navigation and no horizontal overflow on mobile.
- Document capture to PDF with a synthetic browser camera, PDF open/print action, invocation of the text-print API and offline PDF rendering.

Physical printers, flatbed scanner drivers, native app signing and every device/browser combination were not tested. Browser-based print jobs must be confirmed in the browser or operating-system print interface.

## Discoverability and release verification

The discoverability update added three automated routing and feedback tests
(159 Node tests total), 241 prerendered tool routes, and a production export
check that validates each route, canonical URL, sitemap entry and interactive
tool form. Run `npm run test:export` after building to reproduce this check.

The earlier 241-tool browser run documented above is not a substitute for
browser regression testing of later releases.

## Reproduce the optional browser smoke test

From the repository root, build and start the preview server:

```sh
npm ci
npm run build
npm run preview
```

In another terminal, create a Python virtual environment and install the optional test prerequisites:

```sh
python -m venv .venv
# Activate the virtual environment for your platform.
python -m pip install -r tests/browser-requirements.txt
python -m playwright install chromium
python tests/browser-smoke.py
```

Set `BUSINESS_TOOLS_URL` if testing a different host or base path. Optionally set `BROWSER_EXECUTABLE` to a compatible Chromium executable. Supply specific tool IDs as arguments to run a subset. The suite generates temporary synthetic QA files and prints the output directory for inspection. It does not use customer data, business records or authentication.
