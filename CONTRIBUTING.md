# Contributing

Business Tools welcomes contributions that make everyday business tools more reliable, inclusive, private and accessible.

1. Check [existing issues](https://github.com/misterashishin/business-toolkit/issues). Open an issue for substantial changes so the scope can be discussed.
2. Fork the repository and create a focused branch.
3. Install Node.js 24+, run `npm ci`, and start with `npm run dev`.
4. Add or update automated tests for behavioral changes. Run `npm run typecheck`, `npm test`, and `npm run build`.
5. Verify your changes on phone-sized and desktop layouts. Check offline behavior for changes to the app shell or processing engines.
6. Submit a pull request with a short explanation, verification steps and any limitations.

## Design principles

- On-device and account-free. Do not introduce an authentication service, database, tracking SDK or mandatory remote API.
- Never commit real customer or company data, credentials, API tokens or identification documents.
- Keep processing stateless: return a downloadable or copyable result, leave original files intact, and document supported formats and limitations.
- For a new utility, add a definition and real handler in the appropriate lib/extended module, register it in lib/extended/index.ts, update the catalogue and add verification fixtures. Preserve stable tool IDs and update the README category counts. Prefer real, useful self-contained tools over placeholder screens.
- Make inputs keyboard accessible, validation clear, and destructive actions confirmable.
- For financial calculations, specify assumptions, handle division by zero, and do not present outputs as official tax or compliance advice.
- Respect the MIT license and only contribute material you have the right to share.

Be respectful, constructive and specific in discussions. Explore the [roadmap](docs/roadmap.md) for areas where help is welcome.
