import { Code, ExternalLink } from "lucide-react";
import { SUPPORTED_YEARS } from "../config/reportingYears";

// Keep the displayed coverage aligned with the application's reporting years.
const firstYear = Math.min(...SUPPORTED_YEARS);
const lastYear = Math.max(...SUPPORTED_YEARS);
const reportingYears =
  firstYear === lastYear ? String(firstYear) : `${firstYear}–${lastYear}`;

function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <p className="footer-source">
          IPEDS data via the{" "}
          <a href="https://educationdata.urban.org/">Urban Institute</a>
          {" · "}{reportingYears}
        </p>
        <a
          className="footer-repository"
          href="https://github.com/ozymandias724/UniFi-Health"
        >
          <Code size={16} aria-hidden="true" />
          GitHub
          <ExternalLink size={12} aria-hidden="true" />
        </a>
      </div>
    </footer>
  );
}

export default Footer;
