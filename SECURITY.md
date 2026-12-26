# Security and privacy

Report suspected vulnerabilities through GitHub private vulnerability reporting if enabled. Otherwise open an issue asking for a private reporting contact without publishing exploit details.

Include the affected version or commit, browser, tool, impact and minimal reproduction with synthetic files. Never attach private documents or test another person's data without permission.

## Data handling

Business Tools is a static application: user inputs, files and results are kept temporarily in browser memory during processing. It has no account, database, application telemetry or document-upload endpoint. Download or copy outputs before navigating away. The site cannot protect information from a compromised device, browser extension or modified hosting origin. Use HTTPS and an origin you trust.

Service-worker caching is for application assets, not user documents. Original inputs are not overwritten. Never assume metadata removal provides forensic sanitization; verify important outputs independently. Documents with unusual structures may exhaust browser resources, despite input size and dimension limits. Use trusted documents.

For earlier versions, stored records may still exist in the browser; the application offers optional export without deleting them. Use caution when sharing a device.

The software does not guarantee legal, tax, accounting or official-document compliance.
