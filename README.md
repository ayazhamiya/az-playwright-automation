# az-playwright-automation

A **production-ready Playwright test automation framework** built with TypeScript — designed to be used as a GitHub template. Clone it, swap the target URL, and start writing tests immediately.

Includes **ready-to-use AI features** powered by [Claude](https://anthropic.com/claude):

- AI Failure Analyst — root-cause analysis on test failures
- AI Test Generator — generate `.spec.ts` files from a URL or user story
- Self-Healing Locators — AI finds alternative selectors when one breaks

---

## Quick Start

```bash
# 1. Clone (or use as GitHub template)
git clone https://github.com/your-username/az-playwright-automation.git
cd az-playwright-automation

# 2. Install
npm install
npx playwright install

# 3. Run the demo tests (targets SauceDemo + JSONPlaceholder — no setup needed)
npm test

# 4. View the report
npm run report
```

Demo tests work out of the box — no `.env` changes needed.

---

## Features

| Category         | What's included                                                           |
| ---------------- | ------------------------------------------------------------------------- |
| **Framework**    | Playwright v1.58+, TypeScript strict mode                                 |
| **Architecture** | Page Object Model, composed helpers (no God-class), fixture injection     |
| **Browsers**     | Chrome, Firefox, Safari, Mobile Chrome, Mobile Safari                     |
| **Test types**   | UI, API, Accessibility (axe-core), Visual (extensible)                    |
| **Config**       | Multi-environment (.env / .env.staging / .env.production), Zod validation |
| **Auth**         | Worker-scoped session caching, `authenticatedPage` fixture                |
| **Reporting**    | HTML report, Allure (optional), ELK dashboard (optional)                  |
| **CI/CD**        | GitHub Actions matrix (per browser, per env)                              |
| **AI**           | Failure analysis, test generation, self-healing locators                  |
| **Tooling**      | ESLint, Prettier, VS Code settings                                        |

---

## Project Structure

```
az-playwright-automation/
├── src/
│   ├── ai/                    # AI features (Claude-powered)
│   │   ├── ai.client.ts       # Anthropic SDK wrapper
│   │   ├── failure-analyst.ts # Analyze test failures with AI
│   │   ├── test-generator.ts  # Generate tests from URL or story
│   │   └── self-healing.ts    # AI-powered locator healing
│   ├── api/
│   │   └── rest.client.ts     # Typed REST API client
│   ├── config/
│   │   ├── env.config.ts      # Env loader (Zod validated)
│   │   └── test.config.ts     # Structured test settings
│   ├── data/
│   │   ├── factories/         # Faker-based data generators
│   │   └── providers/         # JSON data providers
│   ├── fixtures/
│   │   ├── index.ts           # Merged test export
│   │   ├── base.fixture.ts    # Page object fixtures
│   │   ├── auth.fixture.ts    # Auth caching fixture
│   │   └── api.fixture.ts     # API request contexts
│   ├── pages/
│   │   ├── base.page.ts       # BasePage (composed helpers)
│   │   ├── sauce/             # SauceDemo page objects (demo)
│   │   └── helpers/           # ElementActions, WaitActions, etc.
│   ├── reporters/
│   │   ├── ai-failure.reporter.ts  # Custom AI reporter
│   │   └── elk.reporter.ts         # ELK reporter (bulk-indexes to ES)
│   ├── types/                 # TypeScript interfaces
│   └── utils/                 # Logger, retry helpers
├── tests/
│   ├── ui/                    # UI tests (SauceDemo)
│   ├── api/                   # API tests (JSONPlaceholder)
│   ├── accessibility/         # Axe-core a11y tests
│   └── ai/                    # AI feature demos
├── scripts/
│   ├── generate-test.ts       # AI test generator CLI
│   ├── analyze-failures.ts    # AI failure analyzer CLI
│   └── elk-setup.ts           # Bootstrap ELK index template + dashboard
├── docker/
│   └── elk/                   # ES index template + Kibana dashboard export
├── docker-compose.elk.yml     # Elasticsearch 8 + Kibana stack
├── playwright.config.ts
├── .env                       # Base config (demo values committed)
└── .env.example               # Template for your own app
```

---

## npm Scripts

| Script                     | Description                 |
| -------------------------- | --------------------------- |
| `npm test`                 | Run all tests               |
| `npm run test:chrome`      | Chrome only                 |
| `npm run test:firefox`     | Firefox only                |
| `npm run test:safari`      | Safari only                 |
| `npm run test:mobile`      | Mobile Chrome + Safari      |
| `npm run test:api`         | API tests only (no browser) |
| `npm run test:smoke`       | Tests tagged `@smoke`       |
| `npm run test:regression`  | Tests tagged `@regression`  |
| `npm run test:headed`      | Run with visible browser    |
| `npm run test:ui`          | Open Playwright UI mode     |
| `npm run test:debug`       | Debug mode                  |
| `npm run test:staging`     | Run against staging env     |
| `npm run report`           | Open HTML test report       |
| `npm run report:allure`    | Serve Allure report         |
| `npm run clean`            | Remove all artifacts        |
| `npm run lint`             | ESLint check                |
| `npm run format`           | Prettier format             |
| `npm run ai:generate-test` | AI test generator           |
| `npm run ai:analyze`       | AI failure analyzer         |
| `npm run elk:up`           | Start ELK Docker stack      |
| `npm run elk:setup`        | Bootstrap index template + Kibana dashboard |
| `npm run elk:reset`        | Tear down volumes and re-bootstrap          |

---

## Configuration

All configuration is driven by environment variables, validated with Zod.

```bash
# Copy the template
cp .env.example .env.local   # .env.local is git-ignored

# Edit .env.local with your app's values
BASE_URL=https://your-app.com
AUTH_USERNAME=your_user
AUTH_PASSWORD=your_pass
API_BASE_URL=https://your-app.com/api
```

### Multi-Environment

```bash
npm run test:staging   # loads .env + .env.staging
npm run test:prod      # loads .env + .env.production
```

### All Environment Variables

| Variable              | Default                      | Description                  |
| --------------------- | ---------------------------- | ---------------------------- |
| `BASE_URL`            | saucedemo.com                | Application URL              |
| `API_BASE_URL`        | jsonplaceholder.typicode.com | API base URL                 |
| `AUTH_USERNAME`       | standard_user                | Login username               |
| `AUTH_PASSWORD`       | secret_sauce                 | Login password               |
| `HEADLESS`            | true                         | Run browser headless         |
| `WORKERS`             | 4                            | Parallel workers             |
| `RETRIES`             | 1                            | Test retries on failure      |
| `ENABLE_ALLURE`       | false                        | Enable Allure reporter       |
| `ENABLE_VIDEO`        | false                        | Record video on failure      |
| `ENABLE_TRACE`        | false                        | Capture trace on failure     |
| `ANTHROPIC_API_KEY`   | —                            | API key for AI features      |
| `ANTHROPIC_MODEL`     | claude-sonnet-4-6            | Claude model to use          |
| `AI_FAILURE_ANALYSIS` | false                        | Enable AI failure analysis   |
| `AI_SELF_HEALING`     | false                        | Enable self-healing locators |
| `ELK_ENABLED`         | false                        | Enable ELK reporter          |
| `ELASTICSEARCH_URL`   | http://localhost:9200        | Elasticsearch endpoint       |
| `KIBANA_URL`          | http://localhost:5601        | Kibana endpoint              |
| `ELK_INDEX`           | playwright-results           | Index prefix (monthly rotation) |

---

## AI Features

Add your Anthropic API key to `.env.local` to unlock AI features:

```bash
ANTHROPIC_API_KEY=sk-ant-...
```

### 1. AI Failure Analyst

Automatically analyses failed tests and suggests fixes. Enable it in `.env.local`:

```bash
AI_FAILURE_ANALYSIS=true
```

When a test fails, the reporter calls Claude with the error + screenshot and prints:

```
     AI Analysis: Login > wrong password shows error
     Root Cause : The error selector [data-test="error"] returned empty text
     Suggestion : Add a wait for the error container to be visible before reading text
     Confidence : high
```

A JSON report is also saved to `reports/ai-analysis.json`.

### 2. AI Test Generator

Generate a complete `.spec.ts` file from a URL or user story:

```bash
# From a URL
npm run ai:generate-test -- --url https://www.saucedemo.com

# From a user story
npm run ai:generate-test -- --story "User adds items to cart and completes checkout"

# With custom output path
npm run ai:generate-test -- --url https://example.com --output tests/ui/example.spec.ts
```

### 3. Self-Healing Locators

When a locator breaks (selector changed in the app), the self-healer asks Claude for alternatives:

```typescript
import { healLocator } from '../src/ai/self-healing';

// In your page object, when a locator is unstable:
const el = await healLocator(this.page, this.brokenLocator, 'submit button');
await el.click();
```

Enable in `.env.local`:

```bash
AI_SELF_HEALING=true
```

Demo test: `tests/ai/self-healing.spec.ts`

---

## ELK Dashboard

This framework includes an optional ELK (Elasticsearch + Kibana) integration that ships test results to a persistent store and renders them as a Kibana dashboard with 7 pre-built Lens visualisations.

### When to use ELK over the HTML reporter

The built-in Playwright HTML report and Allure are perfect for **per-run inspection** — you open them immediately after a run to read failures. ELK is a different tool solving a different problem: **cross-run observability over time**.

Reach for ELK when:

- **Flakiness hunting** — you need to know which tests fail intermittently across dozens of runs, not just the last one. The HTML report is overwritten every run; ELK retains everything.
- **Trend analysis** — you want to see whether pass rate is improving or degrading after a refactor, dependency upgrade, or deploy.
- **Large test suites** — when you have hundreds of tests across multiple browsers, projects, and environments, aggregating results manually is impractical. ELK's query language (KQL) lets you slice by browser, tag, duration, or error class in seconds.
- **Team dashboards** — QA leads and PMs can monitor test health without touching the terminal or understanding Playwright internals.
- **Correlating failures with deploys** — if you enrich test result documents with a build/deploy identifier, you can pinpoint exactly which release introduced a failure.
- **Alerting** — Kibana rules can notify Slack or email when the failure rate crosses a threshold, something a static HTML file cannot do.

Stick with the HTML reporter when:

- You have fewer than ~200 tests and a small team — the overhead of running an ES + Kibana stack outweighs the benefit.
- You only care about the current run (debugging a single failure, quick smoke check).
- You are on CI without a persistent ELK endpoint — the reporter silently skips indexing when `ELK_ENABLED` is not set, so there is no breakage.

### Quick start

```bash
# 1. Start the stack (requires Docker)
npm run elk:up

# 2. Bootstrap index template + Kibana dashboard (wait ~30 s for ES to be ready)
npm run elk:setup

# 3. Enable the reporter and run tests
ELK_ENABLED=true npm test

# 4. Open Kibana
open http://localhost:5601
# Navigate to Analytics → Dashboards → "Playwright Test Results"
```

### Reset

```bash
npm run elk:reset   # tears down volumes, restarts, re-runs setup
```

> **Note:** ELK requires ~4 GB of free RAM for Elasticsearch. The reporter gracefully no-ops when `ELK_ENABLED` is `false` or unset, so it never blocks local or CI runs.

---

## Adapting to Your App

1. **Update `.env.local`** with your app's URL and credentials
2. **Replace SauceDemo pages** in `src/pages/sauce/` with your own page objects
3. **Update `src/fixtures/base.fixture.ts`** to inject your pages
4. **Write tests** in `tests/ui/`, `tests/api/`, `tests/accessibility/`
5. **Run**: `npm test`

### Adding a Page Object

```typescript
// src/pages/my-page.ts
import { BasePage } from './base.page';
import type { PageMeta } from '../types/page.types';

export class MyPage extends BasePage {
  readonly meta: PageMeta = {
    name: 'MyPage',
    path: '/my-path',
    description: 'My application page',
  };

  readonly submitButton = this.page.locator('[data-testid="submit"]');

  async submit(): Promise<void> {
    await this.actions.click(this.submitButton);
  }
}
```

---

## Demo Tests

The included demo tests run against public sites and require no setup:

| Test file                                | Target                       | Covers                         |
| ---------------------------------------- | ---------------------------- | ------------------------------ |
| `tests/ui/sauce-login.spec.ts`           | saucedemo.com                | Login flows, error states      |
| `tests/ui/sauce-products.spec.ts`        | saucedemo.com                | Product listing, sorting, cart |
| `tests/ui/sauce-cart.spec.ts`            | saucedemo.com                | Cart management, checkout      |
| `tests/api/jsonplaceholder.spec.ts`      | jsonplaceholder.typicode.com | CRUD API, schema validation    |
| `tests/accessibility/sauce-a11y.spec.ts` | saucedemo.com                | WCAG axe-core scans            |

---

## CI/CD

GitHub Actions runs tests in parallel across 4 browser projects on every push/PR.

To enable AI failure analysis in CI, add `ANTHROPIC_API_KEY` as a GitHub secret and set `AI_FAILURE_ANALYSIS: true` in the workflow env.

---

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) or open an issue.

---

## License

[MIT](LICENSE)
