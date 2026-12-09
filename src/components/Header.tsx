import { Building2, Map, Columns2, History, TrendingUp, Search } from "lucide-react";
import { Link, NavLink, useLocation, useNavigate } from "react-router";
import { useRef } from "react";
import InstitutionPicker, { type InstitutionPickerHandle } from "./InstitutionPicker";
import { useUniversityDirectory } from "../hooks/useUniversityDirectory";
import { DEFAULT_YEAR } from "../config/reportingYears";
import { navigationLink, profileLink } from "../utils/applicationUrl";

function Header() {
  const pickerRef = useRef<InstitutionPickerHandle>(null);
  const navigate = useNavigate();
  const directory = useUniversityDirectory(DEFAULT_YEAR);
  const { search } = useLocation();
  const params = new URLSearchParams(search);
  const destinations = [
    { label: "Explore", to: navigationLink("/", params), Icon: Building2 },
    { label: "Map", to: navigationLink("/map-view", params), Icon: Map },
    { label: "Compare", to: navigationLink("/compare", params), Icon: Columns2 },
    { label: "History", to: "/history", Icon: History },
    { label: "Trends", to: "/trends", Icon: TrendingUp },
  ];

  return (
    <header className="site-header">
      <div className="container">
        <Link className="site-brand" to="/">UniFi Health</Link>
        <nav className="primary-navigation" aria-label="Main navigation">
          {destinations.map(({ label, to, Icon }) => (
            <NavLink key={label} to={to} end>
              <Icon size={22} aria-hidden="true" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <button type="button" className="global-search-trigger"
          aria-label="Search institutions" aria-haspopup="dialog"
          onClick={() => pickerRef.current?.open()}>
          <Search size={20} aria-hidden="true" />
          <span>Search institutions...</span>
        </button>
        <InstitutionPicker
          ref={pickerRef}
          title="Search institutions"
          directory={directory}
          onSelect={({ unitid }) => navigate(profileLink(unitid, DEFAULT_YEAR))}
        />
      </div>
    </header>
  );
}

export default Header;
