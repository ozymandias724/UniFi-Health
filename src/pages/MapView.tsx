/*
 * University map page. The directory supplies locations, while the local
 * finance summaries supply marker and cluster colors. Search selection moves
 * the map via MapNavigator and lets UniversityMarkers reveal the matching
 * popup. Tiles are loaded from OpenStreetMap.
 */

// react stuff
import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import ResponsiveDialog from "../components/ResponsiveDialog";
// my components
import type { University } from "../types/university.ts";
import type { UniversityFinanceSummary } from "../types/finance";
import UniversitySearch from "../components/UniversitySearch";
import MapNavigator from "../components/map/MapNavigator";

import UniversityMarkers from "../components/map/UniversityMarkers";
import { useInstitutionId } from "../hooks/useInstitutionId";
import { useReportingYear } from "../hooks/useReportingYear";
import { useUniversityDirectory } from "../hooks/useUniversityDirectory";
import { useFinanceSummaries } from "../hooks/useFinanceSummaries";
import YearSelector from "../components/YearSelector";

// leaflet stuff
import { MapContainer, TileLayer } from "react-leaflet";
import "react-leaflet-cluster/dist/assets/MarkerCluster.css";
import "react-leaflet-cluster/dist/assets/MarkerCluster.Default.css";
import "leaflet/dist/leaflet.css";

const EMPTY_UNIVERSITIES: University[] = [];
const EMPTY_FINANCES: UniversityFinanceSummary[] = [];

function MapView() {
  const { year } = useReportingYear();
  const [searchOpen, setSearchOpen] = useState(false);

  const directory = useUniversityDirectory(year);
  const summaries = useFinanceSummaries(year);

  const hasError = directory.status === "error" || summaries.status === "error";
  const isReady =
    directory.status === "success" && summaries.status === "success";
  const isLoading = !hasError && !isReady;

  // Keep markers and search empty until both annual datasets are available.
  const universities = isReady ? directory.data : EMPTY_UNIVERSITIES;
  const finances = isReady ? summaries.data : EMPTY_FINANCES;

  // The URL is the source of truth for institution selection.
  const { unitid, setUnitid } = useInstitutionId();

  // Resolve the selected institution from the current directory.
  const selectedUniversity =
    unitid !== null
      ? (universities.find((university) => university.unitid === unitid) ??
        null)
      : null;
  function handleUniversitySelect(university: University | null) {
    setUnitid(university?.unitid ?? null);
  }

  const financesByUnitid = useMemo(
    () => new Map(finances.map((record) => [record.unitid, record])),
    [finances],
  );

  return (
    <main className="main map-page">
      <section className="map-view">
        <div className="container">
          <div className="map-toolbar">
            <h1>University Map</h1>
            <div className="map-toolbar-controls">
              <ResponsiveDialog
                open={searchOpen}
                onOpenChange={setSearchOpen}
                title="Find on map"
                autoFocus
                trigger={(
                  <button type="button" className="btn" data-variant="secondary">
                    <Search size={18} aria-hidden="true" />
                    Find on map
                  </button>
                )}
              >
                {isReady ? (
                  <UniversitySearch
                    key={year}
                    universities={universities}
                    selectedUniversity={null}
                    dismissOnEscape={false}
                    onSelect={(university) => {
                      setSearchOpen(false);
                      handleUniversitySelect(university);
                    }}
                  />
                ) : hasError ? (
                  <p role="alert">Unable to load data for {year}. Please try again.</p>
                ) : <p role="status">Loading data for {year}...</p>}
              </ResponsiveDialog>
              <YearSelector />
            </div>
          </div>

          {(isLoading || hasError) && (
            <p role="status">
              {isLoading ? `Loading data for ${year}...` : `Unable to load data for ${year}. Please try again.`}
            </p>
          )}

          <MapContainer
            center={[39.8283, -98.5795]}
            zoom={4}
            scrollWheelZoom={true}
            className="university-map"
          >
            <MapNavigator selectedUniversity={selectedUniversity} />

            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            <UniversityMarkers
              universities={universities}
              selectedUniversity={selectedUniversity}
              financesByUnitid={financesByUnitid}
              onSelect={handleUniversitySelect}
            />
          </MapContainer>
          {isReady && (
            <p className="map-dataset-status" role="status">
              {universities.length.toLocaleString()} universities · {finances.length.toLocaleString()} financial summaries · {year}
            </p>
          )}
        </div>
      </section>
    </main>
  );
}

export default MapView;
