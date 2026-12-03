import { useSearchParams } from "react-router";
import PageIntro from "../components/PageIntro";
import { SUPPORTED_YEARS } from "../config/reportingYears";

function HistoricalCompare() {
  const [searchParams] = useSearchParams();
  const unitidParam = searchParams.get("unitid") ?? "";
  const parsedUnitid = Number(unitidParam);
  const unitid = /^\d+$/.test(unitidParam) &&
    Number.isSafeInteger(parsedUnitid) && parsedUnitid > 0
    ? parsedUnitid
    : null;

  const firstYear = Math.min(...SUPPORTED_YEARS);
  const lastYear = Math.max(...SUPPORTED_YEARS);
  const from = SUPPORTED_YEARS.find(
    (year) => year === Number(searchParams.get("from")),
  ) ?? firstYear;
  const to = SUPPORTED_YEARS.find(
    (year) => year === Number(searchParams.get("to")),
  ) ?? lastYear;

  // Historical comparison requires at least two distinct reporting years.
  const startYear = from < to ? from : firstYear;
  const endYear = from < to ? to : lastYear;
  const years = SUPPORTED_YEARS.filter(
    (year) => year >= startYear && year <= endYear,
  );

  return (
    <main className="main historical-compare">
      <PageIntro title="Historical Compare">
        <p>Explore how an institution's finances change over time.</p>
      </PageIntro>
      <section aria-label="Historical comparison selection">
        <h2>Reporting period: {startYear}–{endYear}</h2>
        <p>{years.length} reporting years</p>
        <p>{unitid === null ? "No institution selected." : `Selected institution: ${unitid}`}</p>
        <p>Institution selection and historical analysis are coming next.</p>
      </section>
    </main>
  );
}

export default HistoricalCompare;
