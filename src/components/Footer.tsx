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
        <div className="footer-primary">
          <div className="footer-identity">
            <p className="footer-brand">UniFi Health</p>
            <p>An open-source higher education financial explorer.</p>
          </div>
          <a
            className="footer-repository"
            href="https://github.com/ozymandias724/UniFi-Health"
          >
            <Code size={20} aria-hidden="true" />
            GitHub
            <ExternalLink size={14} aria-hidden="true" />
          </a>
        </div>
        <div className="footer-secondary">
          <p>
            Data sourced from IPEDS via the{" "}
            <a href="https://educationdata.urban.org/">Urban Institute</a>.
          </p>
          <p>{reportingYears} reporting years</p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
