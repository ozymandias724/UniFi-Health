import { useState } from "react";
import { Building2, ChevronDown, Plus, X } from "lucide-react";
import { Link } from "react-router";
import { profileLink } from "../utils/applicationUrl";
import { MAX_COMPARISON_SELECTIONS } from "../config/comparison";
import type { DataResult } from "../types/dataResult";
import type { University } from "../types/university";
import ResponsiveDialog from "./ResponsiveDialog";
import UniversitySearch from "./UniversitySearch";
import "../styles/institution-selection.css";

interface InstitutionSelectionProps {
  unitids: number[];
  directory: DataResult<University[]>;
  directoryYear: number;
  institutionColors?: ReadonlyMap<number, string>;
  profileYears: ReadonlyMap<number, number>;
  onChange: (ids: number[]) => void;
}

export default function InstitutionSelection({ unitids, directory, directoryYear, institutionColors, profileYears, onChange }: InstitutionSelectionProps) {
  const [pickerOpen, setPickerOpen] = useState(false);
  const availableDirectory = directory.status === "success"
    ? { ...directory, data: directory.data.filter(({ unitid }) => !unitids.includes(unitid)) }
    : directory;

  return (
    <ResponsiveDialog
      open={pickerOpen}
      onOpenChange={setPickerOpen}
      title="Select institutions"
      trigger={(
        <button type="button" className={unitids.length === 0 ? "btn" : "institution-selection-trigger"} data-size={unitids.length === 0 ? "lg" : undefined}>
          {unitids.length === 0 ? (<> <Plus size={20} aria-hidden="true" /> Select institutions </>) : (<>
          <span className="institution-selection-summary">
            <strong>{`${unitids.length} ${unitids.length === 1 ? "institution" : "institutions"} selected`}</strong>
            {unitids.map((id) => (
              <span className="institution-summary-name" key={id}>
                {institutionColors?.has(id) && <span className="institution-summary-dot" style={{ backgroundColor: institutionColors.get(id) }} aria-hidden="true" />}
                {directory.status === "success" ? directory.data.find((institution) => institution.unitid === id)?.inst_name ?? `Institution ${id}` : `Institution ${id}`}
              </span>
            ))}
          </span>
          <ChevronDown size={20} aria-hidden="true" />
          </>)}
        </button>
      )}
    >
      <div className="institution-picker-content">
        {unitids.length < MAX_COMPARISON_SELECTIONS && (
          availableDirectory.status === "success" ? (
            <UniversitySearch
              key={directoryYear}
              universities={availableDirectory.data}
              selectedUniversity={null}
              dismissOnEscape={false}
              onSelect={({ unitid: id }) => {
                if (!unitids.includes(id) && unitids.length < MAX_COMPARISON_SELECTIONS) {
                  onChange([...unitids, id]);
                }
              }}
            />
          ) : availableDirectory.status === "error" ? (
            <p role="alert">Unable to load university directory.</p>
          ) : <p role="status">Loading university directory...</p>
        )}
        <p className="institution-picker-note" role="status">
          {unitids.length} of {MAX_COMPARISON_SELECTIONS} institutions selected. Search uses the {directoryYear} directory.
        </p>
        <div className="institution-picker-list">
        {unitids.map((id) => {
          const selected =
            directory.status === "success"
              ? directory.data.find((university) => university.unitid === id)
              : undefined;
          const profileYear = profileYears.get(id);
          return (
            <div className="institution-selection-selection" key={id}>
              <div className="institution-selection-identity">
                {institutionColors?.has(id) && <span
                  className="institution-selection-color"
                  style={{ backgroundColor: institutionColors.get(id) }}
                  aria-hidden="true"
                />}
                <div>
                  <h3>{selected?.inst_name ?? `Institution ${id}`}</h3>
                  {selected && (
                    <p>
                      {selected.city}, {selected.state_abbr}
                    </p>
                  )}
                  {!selected && directory.status === "success" && (
                    <p>Not listed in the {directoryYear} directory.</p>
                  )}
                  {directory.status === "loading" && (
                    <p role="status">Loading institution details...</p>
                  )}
                  {directory.status === "error" && (
                    <p role="alert">Unable to load university directory.</p>
                  )}
                </div>
              </div>
              <div className="institution-selection-actions">
                {profileYear !== undefined && (
                  <Link
                    className="btn"
                    data-variant="secondary"
                    to={profileLink(id, profileYear)}
                    onClick={() => setPickerOpen(false)}
                  >
                    <Building2 size={16} aria-hidden="true" /> View{" "}
                    {profileYear} Profile
                  </Link>
                )}
                <button
                  type="button"
                  className="btn" data-size="icon"
                  data-variant="ghost"
                  aria-label={`Remove ${selected?.inst_name ?? `institution ${id}`} from comparison`}
                  onClick={() =>
                    onChange(
                      unitids.filter((selectedId) => selectedId !== id),
                    )
                  }
                >
                  <X size={18} aria-hidden="true" />
                </button>
              </div>
            </div>
          );
        })}
        </div>
      </div>
    </ResponsiveDialog>
  );
}
