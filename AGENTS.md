# Repository Guidelines

## Stack

ShopLedger is a Node.js application using Express 4 and CommonJS modules. Its browser interface is plain HTML, CSS, and JavaScript served from `public/`. Persistent application data is stored in `data/db.json` through synchronous filesystem access. There is no configured build system, linter, or test framework.

## Module Map

- `server.js` initializes Express, serves static assets, and mounts routes.
- `routes/` contains HTTP handlers for orders, products, customers, and reports.
- `lib/` contains order, inventory, pricing, coupon, tax, ledger, date, report, invoice, and JSON-store logic.
- `config.js` holds shop settings, tax slabs, coupon definitions, and inventory defaults.
- `public/` contains the POS and management UI.
- `data/db.json` is the application data file.

## Commands

- `npm install` installs the dependencies declared in the package files.
- `npm start` starts the app with `node server.js`; the default port is 3000 and can be overridden with `PORT`.
- `npm test` currently exits with an error because no test script is implemented.

## Change Rules

- Before changing behavior, write characterization tests that capture the existing behavior and the intended change.
- Change only the module the ticket is about. Avoid unrelated edits or refactors.
- Tests must never read from or write to `data/db.json`; use isolated fixtures or temporary data instead.
- Do not add dependencies. Use the existing stack and standard Node.js APIs.
