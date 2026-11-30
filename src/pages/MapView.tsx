/*
 * University map page. The directory supplies locations, while the local
 * finance summaries supply marker and cluster colors. Search selection moves
 * the map via MapNavigator and lets UniversityMarkers reveal the matching
 * popup. Tiles are loaded from OpenStreetMap.
 */

// react stuff
import { useMemo } from "react";
import { useSearchParams } from "react-router";
// my components
import type { University } from "../types/university.ts";
import type { UniversityFinanceSummary } from "../types/finance";
import UniversitySearch from "../components/UniversitySearch";
import MapNavigator from "../components/map/MapNavigator";

import UniversityMarkers from "../components/map/UniversityMarkers";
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
  const [searchParams, setSearchParams] = useSearchParams();
  const unitidParam = searchParams.get("unitid");
  const unitid = unitidParam === null ? null : Number(unitidParam);

  // Resolve the selected institution from the current directory.
  const selectedUniversity =
    unitid !== null && Number.isSafeInteger(unitid) && unitid > 0
      ? (universities.find((university) => university.unitid === unitid) ??
        null)
      : null;
  function handleUniversitySelect(university: University | null) {
    setSearchParams((previous) => {
      const next = new URLSearchParams(previous);

      if (university) {
        next.set("unitid", String(university.unitid));
      } else {
        next.delete("unitid");
      }

      return next;
    });
  }

  const financesByUnitid = useMemo(
    () => new Map(finances.map((record) => [record.unitid, record])),
    [finances],
  );

  return (
    <main className="main">
      <section className="map-view">
        <div className="container">
          <h1>University Map</h1>
          <p role="status">
            {isLoading
              ? `Loading data for ${year}...`
              : hasError
                ? `Unable to load data for ${year}. Please try again.`
                : `Loaded ${universities.length} universities and ${finances.length} financial summaries for ${year}.`}
          </p>

          <YearSelector />

          <UniversitySearch
            universities={universities}
            selectedUniversity={selectedUniversity}
            onSelect={handleUniversitySelect}
          />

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
        </div>
      </section>
    </main>
  );
}

export default MapView;
