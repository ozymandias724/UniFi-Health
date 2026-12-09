# UniFi Health (University Financial Health)

UniFi Health is an interactive application for exploring historical financial information reported by U.S. universities. It combines institutional search, comparative financial visualizations, and geographic exploration to make public higher education data more accessible.

[Live application](https://kylemarcy.com/unifi-health/)

## Features

- **Financial Explorer:** fuzzy institutional search, detailed financial profiles, and a recent-history preview of up to four reporting years.
- **Map View:** geographic exploration with financial color coding and marker clustering.
- **Institutional Compare:** compare up to four institutions in the same reporting year using seven comparative charts.
- **Historical Compare:** explore one to four institutions over a selectable reporting period, covering performance, position, and scale.
- **Trends:** explore sector-wide financial summaries and year-to-year revenue coverage grade migration.
- Shareable URLs, responsive layouts, and automatic light and dark themes.

Supported reporting years: **2014–2023**, with 2023 as the default.

## Getting Started

Built with React, TypeScript, Vite, TanStack Query, React Leaflet, Recharts, and Fuse.js. Node.js 24 is recommended for development and the TypeScript data pipeline.

```sh
npm ci
npm run dev
```

The application requires the published datasets under `public/data/`. If unavailable, generate them using the data pipeline below. Detailed financial records and map tiles require network access.

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm test` | Run automated tests |
| `npm run lint` | Run Oxlint |
| `npm run typecheck` | Validate TypeScript |
| `npm run build` | Type-check and create a production build |
| `npm run preview` | Preview the production build |

## Application Architecture

### Views and navigation

The five pages are loaded on demand. React Router manages navigation, and nuqs manages URL-backed institution selections, reporting years, historical ranges, analytical tabs, and Trends filters. Examples below are relative to the deployment base.

| View | Example URL |
| --- | --- |
| Explorer | `/?unitids=166027&year=2023` |
| Map View | `/map-view?unitids=166027&year=2023` |
| Institutional Compare | `/compare?year=2023&unitids=166027,166683` |
| Historical Compare | `/history?unitids=166027&from=2014&to=2023` |
| Trends | `/trends?from=2014&to=2023` |

Explorer retrieves detailed financial records on demand and uses published annual summaries for its historical preview. Map View uses annual directories and summaries. Institutional Compare resolves selections for a common year; Historical Compare uses the latest configured directory for institution search and annual summaries for the selected range. Its profile link points to the latest available year in that range.

Comparison selections are URL-driven, not stored in a persistent cart. Shared institution selection uses Fuse.js search and ResponsiveDialog (Radix Dialog on desktop, Vaul drawer on compact screens). Pages retain ownership of selection and navigation rules. Global search opens an Explorer profile; contextual search adds institutions to a comparison. The Overview tab displays all analytical groups; focused tabs show individual groups. Tabs are URL-backed and Overview is the default.

### Data access and state

Pages coordinate URL state, data requirements, and presentation. Services handle local and remote data access, hooks coordinate requests, and pure utilities handle financial calculations and formatting.

| Module | Responsibility |
| --- | --- |
| `services/universityData.ts` | Load published datasets and detailed API records; check detailed response identity |
| `hooks/useAnnualData.ts` | Share annual dataset queries by dataset and year |
| `hooks/useUniversityDirectory.ts` / `useFinanceSummaries.ts` | Retrieve single-year datasets |
| `hooks/useUniversityFinances.ts` / `useVariableMetadata.ts` | Retrieve detailed records and field metadata |
| `hooks/useComparisonUniversities.ts` | Resolve institutional comparison selections |
| `hooks/useFinancialHistory.ts` | Resolve annual summaries into historical rows and availability states |

TanStack Query shares cached datasets and in-flight requests across views. Published snapshots and metadata have an infinite stale time; detailed financial records have a five-minute stale time. Unused queries are eligible for garbage collection after 15 minutes. Automatic retries are disabled, and fetch requests receive cancellation signals.

The shared `DataResult<T>` contract distinguishes idle, loading, error, and success states. Successful results may contain missing records or empty collections; missing data is not equivalent to a failed request.

### Financial calculations

`getFinancialTotals` centralizes the canonical revenue and expense fields. `financialCalculations.ts` provides shared calculations for net assets, liabilities-to-assets ratios, amounts per FTE, and revenue less expenses. Historical and institutional comparisons use these same definitions.

## Data Sources and Interpretation

Institutional and financial data comes from the Urban Institute's [Education Data Portal](https://educationdata.urban.org/), using the Integrated Postsecondary Education Data System (IPEDS). Education Data Portal data is provided under the [Open Data Commons Attribution License](https://opendatacommons.org/licenses/by/1-0/).

The initial directory is restricted to active, degree-granting, four-year institutions. Publication reconciles directory and financial records, excludes specified parent-child reporting classifications and potential administrative entities, and requires revenue and expense totals.

| Source | Purpose |
| --- | --- |
| `public/data/{year}/universities.json` | Published institutional directory |
| `public/data/{year}/finances.json` | Annual financial summaries |
| `public/data/variables.json` | Financial field labels and metadata |
| Education Data Portal finance API | Detailed institutional financial records |
| OpenStreetMap | Map tiles |

All views use `rev_total_current` and `exp_total_current` as canonical totals for comparative visualizations. Expense-to-revenue donuts and historical ratio charts display expenses divided by revenue. Map markers and the institutional revenue coverage chart use the inverse, revenue divided by expenses. Map cluster colors represent the percentage of institutions with expenses exceeding revenue among those with valid ratios.

Reported amounts are not inflation-adjusted. Revenue less expenses is not necessarily net income, and calculated net assets need not equal reported equity. Per-FTE metrics use reported enrollment. Ratios and letter grades are descriptive indicators, not comprehensive assessments of institutional financial health.

The summary normalization policy maps nonfinite or missing values and the codes `-1`, `-2`, and `-3` to `null`. Detailed API records retain field-specific interpretation, including potentially legitimate signed monetary amounts. Calculated negative results are not treated as missing codes. Missing historical values are not plotted as zero, and institutional coverage can vary by year.

## Data Pipeline

The data pipeline maintains separate raw and published annual datasets. Data generation is independent of normal application development and production builds.

### Generate an Annual Dataset

Run the following commands from the project root, using the same reporting year throughout:

```sh
npm run generate:directory -- --year 2023
npm run generate:finances -- --year 2023
npm run data:build -- --year 2023
npm run data:build -- --year 2023 --publish
npm run data:audit -- --year 2023
```

The directory generator retrieves institutional records. The finance generator uses that directory to retrieve corresponding financial summaries.

The build script validates and reconciles both datasets. It performs a dry run by default; review the reported statistics before running it with `--publish`.

The audit script reports financial field coverage and reporting classifications without modifying the published datasets.

Omitting `--year` uses the configured default reporting year.

### Refresh Variable Metadata

Financial field labels and descriptions are maintained separately from annual datasets.

```sh
npm run generate:variables
```

### Add a Reporting Year

1. Generate the directory and financial summaries for the desired year.
2. Validate, publish, and audit the annual datasets.
3. Add the year to `SUPPORTED_YEARS` in `src/config/reportingYears.ts`, maintaining chronological order.
4. Update `DEFAULT_YEAR` if appropriate.
5. Verify Explorer, Map View, institutional and historical comparisons, and Trends, then run the automated tests.

### Pipeline Reliability

The data pipeline includes:

- Shared HTTP request handling with timeouts and retries.
- Batched financial data retrieval.
- Runtime validation of institutional and financial records.
- Duplicate UNITID detection.
- Reconciliation of directory and finance datasets.
- Protection against publishing empty datasets.
- Atomic writes for individual JSON files.

Raw datasets are retained for reproducibility. Published datasets contain the reconciled institutional directory and financial summaries consumed by the application.

## Project Structure

```text
src/
├── components/     # Shared UI, financial charts, and map components
├── config/         # Reporting years, financial fields, and query settings
├── hooks/          # Data access and domain-specific hooks
├── pages/          # Five application views
├── services/       # Local and remote data access
├── styles/         # Shared and component-specific CSS
├── types/          # Domain types and asynchronous result contracts
└── utils/          # Financial calculations, formatting, and helpers
scripts/            # Data generation, publication, audit, and automated tests
data/raw/          # Raw annual directory and finance datasets
public/data/        # Published annual datasets and variable metadata
```

The application and data pipeline share financial summary definitions, data types, and reporting year configuration.

## Testing

The Node.js test runner covers data validation and publication, HTTP requests, atomic file writes, institutional eligibility, financial calculations and normalization, formatting, categorization, map cluster calculations, historical rows, comparison URL handling, and detailed API response validation.

```sh
npm test
npm run lint
npm run typecheck
npm run build
```

Manual regression checks complement these tests: verify institution search on desktop and mobile, reporting year changes, loading and missing-data states, map markers and clusters, comparison selections, historical ranges, shared URLs, and browser back/forward navigation. Use the Network panel to verify dataset reuse across views.

## Development Roadmap

- Validate responsive layouts and dialog behavior on real mobile devices.
- Improve search keyboard navigation and combobox accessibility.
- Profile map and chart rendering before introducing optimizations.
- Add focused browser regression coverage for critical user journeys.

## Maintainability conventions

Keep related logic together and prefer explicit composition over configuration-driven UI. Extract shared behavior when it has a meaningful responsibility, not simply to shorten files. Keep financial calculations independent of React and preserve URL contracts. `getRevenueCoverageRatio` computes revenue divided by expenses as a percentage; `getRevenueCoverageBreakdown` describes expense share and donut geometry; `revenueCoverageRating` owns grade thresholds and colors.

## Styling

The application uses plain CSS organized into shared and component-specific stylesheets. Shared baseline styles are loaded through `src/index.css`; newer controls and page-specific styles are imported by their owners. Shared analytical tab styles live in `content-tabs.css`, separate from Explorer profile layout. Preserve cascade order when relocating existing styles. Semantic design tokens are defined in `src/styles/global.css`, with automatic light and dark themes based on system preferences. Lato and Open Sans are self-hosted through Fontsource.

## Deployment

UniFi Health is deployed as a static single-page application.

```sh
npm run build
```

The production build is generated in `dist/`, including the published JSON datasets.

The current deployment base is `/unifi-health/`, configured in `vite.config.ts`. To build for another deployment path:

```sh
npm run build -- --base=/another-path/
```

The router and local data services use Vite's configured base URL. The hosting environment must support client-side route fallback to the application's `index.html`.

After deployment, verify direct route navigation (including shared comparison URLs), reporting year selection, institutional and historical comparison URLs, financial API access, and map tile loading.

Use of OpenStreetMap's public tile service is subject to its [tile usage policy](https://operations.osmfoundation.org/policies/tiles/).
