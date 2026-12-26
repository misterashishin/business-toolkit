# Business Toolkit

A free, open-source toolbox for business owners, teams, developers, students and anyone who needs to get a task done quickly. Convert, scan and print documents, process images, run calculations, transform data and use developer utilities — directly in a web browser or an installable Progressive Web App (PWA).

[**Open Business Toolkit →**](https://tools.misterashish.in/) · [Report a bug](https://github.com/misterashishin/business-toolkit/issues/new?template=bug_report.md) · [Suggest a tool](https://github.com/misterashishin/business-toolkit/issues/new?template=feature_request.md) · [Contribute](CONTRIBUTING.md)

**241 working utilities · 13 categories · No accounts · No database · No file uploads · MIT license**

![Desktop tool directory](docs/screenshots/desktop.png)

[View mobile layout](docs/screenshots/mobile.png)

## Explore the toolbox

| Category | Tools | Examples |
| --- | ---: | --- |
| Image | 20 | Convert, resize, metadata, background removal, passport photos, product photos, contact sheets, favicon |
| PDF | 14 | Merge, rearrange, extract, compress, watermarks, PDF-to-image, page numbers |
| Office | 18 | Excel/Word/PDF/CSV/JSON conversion, CSV sort, filter, transpose and merge |
| Print & Scan | 7 | Camera document scanner, scan enhancement, PDF printing, A4 photo/text printing, labels, notebook paper |
| QR & Barcode | 4 | QR and barcode generators, image/live camera scanner, vCard QR |
| Business | 27 | One-time invoices, quotations, receipts, purchase orders, packing slips, meeting documents and business calculations |
| Developer | 37 | JSON compare/flatten/extract, UUIDs, secure random passwords, SHA/HMAC, JWT inspection, regex, XML, CSS, SEO and subnet tools |
| Student & Math | 35 | Fractions, statistics, equations, weighted grades, GPA, geometry, study planning, flashcards and citations |
| Text & Data | 34 | Text transformations, line tools, extraction, reading time, diff, word frequency, Markdown tables |
| Calculators | 8 | Margin, target pricing, break-even, discount, taxes, estimates and return on cost |
| Units & Dates | 27 | Metric/imperial unit conversion, timestamps, date / business-day calculations, timezone and duration tools |
| Files & ZIP | 7 | ZIP creation and inspection, batch rename, file sizes, signatures and Base64 conversion |
| Policies | 3 | Privacy, terms and refund-policy drafts |

See the complete [tool catalogue](TOOLS.md). Use the search or category directory, enter the requested inputs, process the result and download, print or copy it. No fictional records or placeholder features are shown.

## Privacy and data handling

- Files, form values and results are processed on the device and held temporarily in memory. No server-side upload endpoint, database, authentication, analytics or third-party processing service is needed.
- Nothing is automatically saved as a business record. Download or copy the result before closing the tool, refreshing the page or navigating away. Your original files are not modified.
- The service worker caches application code and supporting assets, not uploaded files or generated documents. Offline use works after the production app has successfully cached its assets.
- Users upgrading from the previous record-management version can optionally export any existing local records before switching workflows. Existing records are not automatically deleted or migrated.
- A web host may separately log asset requests; use a trusted HTTPS origin. Review downloaded files and keep your own backups.

## Supported formats and boundaries

- Image inputs: JPEG, PNG, WebP, GIF, BMP and AVIF, subject to browser decoding support. Output JPEG/PNG/WebP; animated images become a still frame. Background removal handles a selected or corner-sampled uniform colour with optional edge-connected masking; it is not AI subject segmentation. JPEG EXIF editing supports selected printable-ASCII fields; re-encoding strips most original metadata but is not a forensic sanitization guarantee. Passport photos use adjustable dimensions/cropping and DPI; the A4 sheet has exact physical print dimensions. Verify official specifications independently and print at actual size.
- PDFs: unencrypted documents, structural page editing, metadata, text extraction and raster processing. No password bypass or OCR. Raster compression may lose selectable text, vector quality, annotations and accessibility; a smaller file is not guaranteed. Generated PDFs use a standard font and limited character coverage.
- Office: modern XLSX, DOCX, CSV and JSON. Word/PDF conversion is reflowed text; Excel/PDF creates a table from a selected sheet. This is not a full Microsoft Office rendering engine: exact layout, macros, formula recalculation, formatting and embedded objects are not preserved. CSV exports neutralize potentially executable spreadsheet formulas.
- Print/scan: the camera scanner captures pages with user permission and creates a print-ready PDF; you may also import images from a device or physical scanner. The website cannot directly control arbitrary USB or network scanner hardware, install drivers, list system printers, or issue silent print jobs. Image and text results can call the system print dialog. PDF outputs open in the browser/OS PDF viewer for printing using a connected printer. The user confirms printing; device/browser support varies. No OCR or automatic perspective correction.
- Developer tools use browser Web Crypto where applicable. JWT inspection is decode-only; regex tests use an isolated worker with a timeout. No external requests are needed for these tools.
- Code scanner: supported QR and linear barcode formats from image or optional live camera. Camera and installation depend on browser/device support and secure context. Scanned links are displayed, not opened.
- Policy generators create editable Markdown drafts using the business facts supplied; they do not determine legal obligations or guarantee compliance. Review before publication. Calculators are input-based estimates.
- Typical limits: 40 MiB per file, 100 MiB per batch, 25 files, 24 megapixels per image, 150 PDF pages (30 for raster operations), 10,000 table rows, 100 columns and 250,000 cells. Device memory and document complexity may impose lower practical limits.

## Run locally

Requirements: Node.js 24+ and npm.

```bash
git clone https://github.com/misterashishin/business-toolkit.git
cd business-toolkit
npm ci
npm run dev
```

Open http://localhost:3000.

## Build and deploy

```bash
npm run typecheck
npm test
npm run build
npm run preview
```

Production code is exported to `out/` with no server-side runtime. Serve that directory over HTTPS with a static web host. Build scripts also copy the required PDF worker, fonts, character maps and WASM assets into the export; the service worker prepares a versioned offline cache.

### Deployment

The production site is [tools.misterashish.in](https://tools.misterashish.in/). Deploy the static export using `npm run build` and publish the `out/` directory. For a static host such as Vercel (Other framework preset), use that output directory. Keep the hashed assets, generated service worker and complete tool route directories together. For a subdirectory host, set `NEXT_PUBLIC_BASE_PATH` (e.g. `/business-toolkit`) during build and preview; leave it unset for the live custom domain or native wrapper.

Every tool has an individual, bookmarkable route (for example, [Image Converter](https://tools.misterashish.in/tools/image-convert/)). Older hash links continue to work. The production build produces a sitemap and robots file for search engines.

### Install on desktop and mobile

Install the HTTPS website using the browser's app-install option. On iOS Safari, use Share → Add to Home Screen. Once the app finishes caching, supported tools work offline.

For optional Android and iOS native wrappers, the same source is shared through Capacitor:

```bash
npm run build
npx cap add android
# On macOS:
npx cap add ios
npm run mobile:sync
npm run mobile:android
# On macOS: npm run mobile:ios
```

Native SDKs, platform-specific permissions and signing are required separately. The repository does not include signed app-store binaries. Native WebView camera and downloads require platform/device verification; the PWA is the primary mobile experience.

## Architecture and verification

Next.js App Router, TypeScript, React, static export, Canvas, PDF.js, pdf-lib, ExcelJS, Mammoth, docx, JSZip, Papa Parse, QRCode, JsBarcode, ZXing and EXIF libraries. Tool-specific engines load on demand. The app can be self-hosted; no credentials or API keys are required.

CI runs type checking, automated catalogue, validation and processing-engine tests and a production build on pushes and pull requests. The optional local [browser smoke suite](docs/verification.md) exercises all tool forms with synthetic files. See [CONTRIBUTING.md](CONTRIBUTING.md) for adding tools, and [SECURITY.md](SECURITY.md) for responsible disclosure.

## Community

Use the public issue tracker for reproducible bugs and practical feature requests. Share synthetic examples only, never customer files or credentials. See the [roadmap](docs/roadmap.md) for areas where contributions are especially useful.

## License

[MIT](LICENSE). Third-party dependencies retain their respective licenses.
