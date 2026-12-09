import { Building2, Map, Columns2, History, TrendingUp, Search } from "lucide-react";
import { Link, NavLink, useLocation, useNavigate } from "react-router";
import ResponsiveDialog from "./ResponsiveDialog";
import UniversitySearch from "./UniversitySearch";
import { useUniversityDirectory } from "../hooks/useUniversityDirectory";
import { DEFAULT_YEAR } from "../config/reportingYears";
import { navigationLink, profileLink } from "../utils/applicationUrl";

function Header({ searchOpen, setSearchOpen }: { searchOpen: boolean; setSearchOpen: (open: boolean) => void }) {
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
        <ResponsiveDialog
          open={searchOpen}
          onOpenChange={setSearchOpen}
          title="Search institutions"
          autoFocus
          trigger={(
            <button type="button" className="btn global-search-trigger" data-variant="secondary" aria-label="Search institutions">
              <Search size={20} aria-hidden="true" />
              <span>Search institutions...</span>
            </button>
          )}
        >
          {directory.status === "success" ? (
            <UniversitySearch
              universities={directory.data}
              selectedUniversity={null}
              dismissOnEscape={false}
              onSelect={({ unitid }) => {
                setSearchOpen(false);
                navigate(profileLink(unitid, DEFAULT_YEAR));
              }}
            />
          ) : directory.status === "error" ? (
            <p role="alert">Unable to load university directory.</p>
          ) : <p role="status">Loading university directory...</p>}
        </ResponsiveDialog>
      </div>
    </header>
  );
}

export default Header;
