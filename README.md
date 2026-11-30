# Uni Fi Health (University Financial Health)

Uni Fi Health is an interactive application for exploring historical financial information reported by U.S. universities. It combines institutional search, financial visualizations, and geographic exploration to make publicly available higher education financial data more accessible.

[Live Application](https://kylemarcy.com/financial-explorer-beta/)

## Features

- Fuzzy search by institution name.
- Detailed institutional financial profiles.
- Revenue and expenditure visualizations.
- Interactive map with financial color coding and marker clustering.
- Annual reporting year selection.
- Shareable institution and reporting year URLs.
- Institutional comparison view supporting up to four institution-year selections, with financial performance, position, and scale visualizations.
- Persistent comparison cart accessible from Explorer and Map View.
- Shareable comparison URLs independent of saved selections.
- Responsive layouts with automatic light and dark themes.

Currently supported reporting years are **2021, 2022, and 2023**, with 2023 as the default.

## Getting Started

The application is built with React, TypeScript, and Vite, using React Leaflet for mapping, Recharts for financial visualizations, and Fuse.js for institutional search.

Node.js 24 is recommended for application development and the TypeScript data pipeline.

```sh
npm ci
npm run dev
```

### Development Commands

| Command             | Description                              |
| ------------------- | ---------------------------------------- |
| `npm run dev`       | Start the development server             |
| `npm test`          | Run automated tests                      |
| `npm run lint`      | Run Oxlint                               |
| `npm run typecheck` | Validate TypeScript                      |
| `npm run build`     | Type-check and create a production build |
| `npm run preview`   | Preview the production build             |

## Application Architecture

### Financial Explorer (`/`)

Search for an institution and explore its reported financial information through summary figures, charts, and categorized financial records.

Institution directories and variable metadata are loaded from local JSON datasets. Detailed financial records are retrieved from the Education Data Portal API on demand.

### Map View (`/map-view`)

Explore institutions geographically using pre-generated annual financial summaries.

Individual marker colors represent the ratio of revenue to expenses. Cluster colors represent the percentage of institutions with expenses exceeding revenue, considering only institutions with valid ratios.

Institutions and clusters without valid ratios are displayed in a neutral color.

### Comparison View (`/compare`)

Add institutions to the comparison cart from Financial Explorer or Map View. Each selection is identified by its IPEDS UNITID and reporting year, allowing the same institution to be selected across multiple years.

The comparison sidebar supports up to four unique selections, individual removal, and clearing the cart. Selections are maintained through React Context and persisted in localStorage when available.

The comparison page loads published institutional directories and financial summaries for the required reporting years. Each institution-year card displays institutional information, an expense-to-revenue visualization when available, and a link to its financial profile.

Seven comparative charts are organized into three sections:

- **Financial Performance:** revenue and expenses, and revenue coverage.
- **Financial Position:** assets and liabilities, liabilities-to-assets ratio, and net assets.
- **Institutional Scale:** full-time equivalent enrollment and per-student financial figures.

Cards report loading, request errors, and missing records independently. Comparative charts include selections for which both institutional and financial records are available. The sidebar loads only institutional directories, not financial summaries.

The `items` query parameter is the source of truth for the displayed comparison. For example:

```text
/compare?items=166027:2023,166683:2022
```

URL parameters may be percent-encoded by the browser. Comparison inputs are validated against supported reporting years, positive safe integer UNITIDs, duplicate selections, and the four-selection limit. Shared comparison URLs work independently of the saved cart and do not overwrite it.

### Navigation

Financial Explorer and Map View share institutional search and reporting year selection. The `year` query parameter is the source of truth for the selected reporting year. Missing or unsupported years resolve to the configured default.

Institution selection uses the IPEDS UNITID, allowing users to navigate between views, change reporting years, and share institution-specific links.

Navigation between Explorer and Map View preserves the `unitid` and `year` parameters. The site brand returns to a clean Explorer URL without clearing the comparison cart. Comparison-specific parameters are not carried into other views.

A separate Kitchen Sink page (`/kitchen-sink`) provides a reference for shared UI elements.

### Data Access and State Management

Pages coordinate URL state, data requirements, and presentation. Data acquisition is separated into services and React hooks, while financial calculations and formatting remain in utilities.

| Module | Responsibility |
| --- | --- |
| `services/universityData.ts` | Load annual directories, financial summaries, variable metadata, and detailed API records |
| `hooks/useAnnualData.ts` | Manage annual requests, deduplicate years, retain successful datasets, and cancel obsolete requests |
| `hooks/useUniversityDirectory.ts` | Retrieve a directory for a single reporting year |
| `hooks/useFinanceSummaries.ts` | Retrieve financial summaries for a single reporting year |
| `hooks/useUniversityFinances.ts` | Retrieve detailed financial records for a selected institution and year |
| `hooks/useVariableMetadata.ts` | Retrieve financial field metadata |
| `hooks/useComparisonUniversities.ts` | Resolve institution-year selections from annual directories and summaries |

The shared `DataResult<T>` discriminated union in `src/types/dataResult.ts` represents asynchronous data states:

| Status | Meaning |
| --- | --- |
| `idle` | No request is currently required |
| `loading` | Data is being requested |
| `error` | The request failed; an error object is available |
| `success` | The request completed; data may be `null` or an empty collection |

Comparison results use independent `DataResult` values for institutional and financial records, distinguishing unavailable records from failed requests.

Annual datasets are cached in memory per mounted hook instance. Requests for the same year within an instance are deduplicated, and successful datasets are reused when revisiting reporting years. Pending requests are cancelled when their years are no longer needed or the hook unmounts. Failed requests are not cached as successful results and can be retried when the requested year set changes; the previous error may remain visible during a retry. Refreshing the page is also a recovery option. There is no application-wide dataset cache or automatic retry loop in the annual hook.

### Presentation Components

Pages compose domain-specific components rather than managing all presentation details inline. Explorer uses `SelectedUniversitySummary` and `ReportingDataStatus` for institution information, actions, and reporting availability. Compare uses `ComparisonCard` for individual institution-year results and shared chart components for comparative visualizations. `PageIntro` provides common introductory markup for Explorer and Compare.

## Data Sources

Institutional and financial data is provided by the Urban Institute's [Education Data Portal](https://educationdata.urban.org/), using data from the Integrated Postsecondary Education Data System (IPEDS).

The initial institutional directory is restricted to active, degree-granting, four-year institutions. The publication process further excludes institutions without matching financial records, with specified parent-child reporting classifications, or with missing revenue and expense totals.

| Source                                 | Purpose                                  |
| -------------------------------------- | ---------------------------------------- |
| `public/data/{year}/universities.json` | Published institutional directory        |
| `public/data/{year}/finances.json`     | Annual financial summaries               |
| `public/data/variables.json`           | Financial field labels and metadata      |
| Education Data Portal finance API      | Detailed institutional financial records |
| OpenStreetMap                          | Map tiles                                |

Education Data Portal data is provided under the [Open Data Commons Attribution License](https://opendatacommons.org/licenses/by/1-0/).

Detailed financial records and map tiles require network access.

### Data Interpretation

Reported financial figures are not a comprehensive assessment of institutional financial health.

The expense-to-revenue donuts in Explorer and Compare display **expenses / revenue**, while the map and comparison revenue coverage chart use **revenue / expenses**. These ratios answer different questions and should not be interpreted as interchangeable percentages.

The underlying reported totals also differ by view. Explorer's donut and the map markers use `total_revenues_additions` and `total_expenses_deductions`, while comparison cards and chart rows use `rev_total_current` and `exp_total_current`. These fields can differ for the same institution and year. Harmonizing financial field definitions is a planned data-quality review; the current visualizations should not be assumed to use identical totals.

Missing or suppressed summary values are represented as `null`. Institutional coverage may vary between reporting years, and absence from a dataset does not necessarily indicate institutional closure.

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
5. Verify Explorer, Map View, and cross-year comparisons, then run the automated tests.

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
├── components/     # Reusable UI, financial charts, and map components
├── config/         # Financial fields, reporting years, and application settings
├── context/        # Shared comparison state and persistence
├── hooks/          # Annual request management and domain-specific hooks
├── pages/          # Application views
├── services/       # Local and remote data access
├── styles/         # Shared and component-specific CSS
├── types/          # Domain types and asynchronous result contracts
└── utils/          # Financial calculations, formatting, and helpers

scripts/
├── utils/
├── generate-directory.ts
├── generate-finances.ts
├── generate-variables.ts
├── build-data.ts
├── audit-finances.ts
└── *.test.ts

data/
└── raw/
    ├── directory-{year}.json
    └── finances-{year}.json

public/
└── data/
    ├── variables.json
    └── {year}/
        ├── universities.json
        └── finances.json
```

The application and data pipeline share financial summary definitions, data types, and reporting year configuration.

## Testing

Automated tests use the Node.js test runner and cover data validation, publication, HTTP requests, atomic file writes, institutional eligibility, financial calculations, formatting, categorization, map cluster calculations, comparison selection identity, and comparison URL serialization and validation.

Automated tests are complemented by manual regression checks of React views and browser interactions. Before release, verify institution search (including mobile and iOS), reporting year changes, loading and missing-data states, map markers and clusters, comparison selection persistence, cross-year charts, shared URLs, and navigation. Use the browser Network panel to check annual dataset reuse and confirm that the comparison sidebar does not request financial summaries.

Run the complete verification sequence before publishing changes:

```sh
npm test
npm run lint
npm run typecheck
npm run build
```

## Development Roadmap

Institutional comparisons and hook-local annual dataset caching are implemented. Future development includes:

- Review financial field definitions and harmonize metrics across views where appropriate.
- Historical financial trends and expanded reporting year coverage.
- Evaluate application-wide annual dataset caching if repeated requests across views warrant it.

For data inspection during development, `src/components/university-finances/FinanceDebug.tsx` is retained as an optional diagnostic component rather than part of the normal financial profile.

## Styling

The application uses plain CSS organized into shared and component-specific stylesheets. Semantic design tokens are defined in `src/styles/global.css`, with automatic light and dark themes based on system preferences. Lato and Open Sans are self-hosted through Fontsource.

## Deployment

Uni Fi Health is deployed as a static single-page application.

```sh
npm run build
```

The production build is generated in `dist/`, including the published JSON datasets.

The current deployment base is `/financial-explorer-beta/`, configured in `vite.config.ts`. To build for another deployment path:

```sh
npm run build -- --base=/another-path/
```

The router and local data services use Vite's configured base URL. The hosting environment must support client-side route fallback to the application's `index.html`.

After deployment, verify direct route navigation (including shared comparison URLs), reporting year selection, comparison cart persistence, financial API access, and map tile loading.

Use of OpenStreetMap's public tile service is subject to its [tile usage policy](https://operations.osmfoundation.org/policies/tiles/).
