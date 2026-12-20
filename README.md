# EXPENSO

EXPENSO is a personal expense tracker web app built for a DAIICT hackathon. It tracks income and expenses, categories, budget planning, a calendar view, analytics, an ITR overview with old versus new regime comparison, settings, and Excel export of transactions.

Stack: Next.js 14, React 18, TypeScript, Tailwind CSS, Prisma on SQLite, NextAuth with credentials and optional Google sign-in, Chart.js.

## Command cheat sheet

Install dependencies:

```bash
npm install
```

Set up the environment:

```bash
cp .env.example .env
```

Fill in `NEXTAUTH_SECRET` with a long random value. `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` are optional; the Google provider is only enabled when both are set. `DATABASE_URL` defaults to a local SQLite file.

Create or update the database:

```bash
npx prisma migrate dev
```

Run the app locally:

```bash
npm run dev
```

Open http://localhost:3000, create an account, then use the sidebar: Dashboard, Transactions, Analytics, Calendar, Budget Planning, ITR, Settings, Help.

Run the offline tests:

```bash
npm test
```

Type-check:

```bash
npx tsc --noEmit
```

Production build and start:

```bash
npm run build
npm start
```

## How it works

- Amounts are validated as positive values with at most two decimal places. The default currency is INR; USD, EUR, and GBP can be selected in Settings.
- Transactions belong to the signed-in user. Category ownership and category type are checked on create and update.
- Export to Excel lives under Transactions, with date and category filters and a preview.
- Budget planning is stored in the browser local storage. Budgets and goals have database models but no API yet, so budget plans do not sync across devices.
- Debug, seed, test, and refresh API routes return 404. They do not read or write data.

## Honest limitations

- There is no paid plan, subscription billing, bank connection, or CSV bank import. Excel export exists; import does not.
- Money columns are stored as floating point in SQLite. Input validation rounds to paise, but a future migration to integer minor units is the correct long-term fix.
- Dependencies date from early 2024 and there is no lockfile yet, so installs are not fully reproducible.
- The ITR calculator is an overview tool, not tax advice. Verify figures against current Indian tax rules before filing.
- A static demo cannot run the Next.js server, Prisma, or NextAuth. Any hosted demo is a labeled sample-data recreation, not the real app.

## Security note

A SQLite database file was committed to this public repository during the hackathon. Treat any account registered in that database as exposed and rotate its password anywhere it was reused. New database files are git-ignored; removing the old file from git history requires a separate history rewrite.
