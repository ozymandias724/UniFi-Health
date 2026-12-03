import { useImperativeHandle, useRef, useState } from "react";
import type { ReactNode, Ref } from "react";
import type { DataResult } from "../types/dataResult";
import type { University } from "../types/university";
import UniversitySearch from "./UniversitySearch";

export interface InstitutionPickerHandle {
  open: () => void;
}

interface InstitutionPickerProps {
  ref: Ref<InstitutionPickerHandle>;
  title: string;
  directory: DataResult<University[]>;
  onSelect: (university: University) => void;
  searchKey?: number;
  children?: ReactNode;
}

export default function InstitutionPicker({
  ref,
  title,
  directory,
  onSelect,
  searchKey,
  children,
}: InstitutionPickerProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [session, setSession] = useState(0);

  useImperativeHandle(ref, () => ({
    open() {
      const dialog = dialogRef.current;
      if (!dialog || dialog.open) return;
      dialog.showModal();
      dialog.querySelector("input")?.focus();
    },
  }), []);

  return (
    <dialog
      ref={dialogRef}
      className="comparison-picker"
      aria-label={title}
      onClose={() => setSession((previous) => previous + 1)}
      onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
    >
      <div className="comparison-picker-panel">
        <div className="comparison-picker-heading">
          <h2>{title}</h2>
          <button type="button" className="btn" data-variant="ghost" data-size="sm"
            onClick={() => dialogRef.current?.close()}>Close</button>
        </div>
        {directory.status === "success" ? (
          <UniversitySearch
            key={`${searchKey ?? ""}-${session}`}
            universities={directory.data}
            selectedUniversity={null}
            autoFocus
            dismissOnEscape={false}
            onSelect={(university) => {
              dialogRef.current?.close();
              onSelect(university);
            }}
          />
        ) : directory.status === "error" ? (
          <p role="alert">Unable to load university directory.</p>
        ) : <p role="status">Loading university directory...</p>}
        {children}
      </div>
    </dialog>
  );
}
