/**
 * Shared university search for Explorer and Map View.
 * Fuse.js searches name, city, and state, returning up to ten result buttons.
 * The parent owns the selected university; the input and dropdown stay local.
 * The input reflects the parent selection, including URL-restored selections.
 *
 * Editing the input does not change the parent selection until another result
 * is chosen. Escape closes the list,
 * and outside pointer interactions dismiss the list without relying on blur.
 * Potential follow-ups include a no-results message, arrow-key navigation,
 * keyboard focus dismissal, debouncing, and prebuilding the Fuse index.
 *
 * Fuse.js reference: https://www.fusejs.io/articles/using-fuse-with-react.html
 */
import { Search } from "lucide-react";
import Fuse from "fuse.js";
import { useEffect, useMemo, useRef, useState } from "react";
import type { University } from "../types/university.ts";

interface UniversitySearchProps {
  universities: University[];
  selectedUniversity: University | null;
  onSelect: (university: University) => void;
  autoFocus?: boolean;
  dismissOnEscape?: boolean;
}

function UniversitySearch({
  universities,
  selectedUniversity,
  onSelect,
  autoFocus = false,
  dismissOnEscape = true,
}: UniversitySearchProps) {
  // Keep an editable query separate from the parent-owned selection.
  const selectedName = selectedUniversity?.inst_name ?? "";
  const selectedUnitid = selectedUniversity?.unitid ?? null;
  const [query, setQuery] = useState<string | null>(null);
  const [previousSelection, setPreviousSelection] = useState({
    unitid: selectedUnitid,
    name: selectedName,
  });
  const [isOpen, setIsOpen] = useState(false);
  // Reset local interaction state when the parent selection changes.
  // Compare primitive values so recreated records do not interrupt an edit.
  if (
    previousSelection.unitid !== selectedUnitid ||
    previousSelection.name !== selectedName
  ) {
    setPreviousSelection({ unitid: selectedUnitid, name: selectedName });
    setQuery(null);
    setIsOpen(false);
  }

  const search = query ?? selectedName;
  const isEditing = query !== null;
  const searchRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const fuse = useMemo(
    () =>
      new Fuse(universities, {
        keys: [
          { name: "inst_name", weight: 0.8 },
          { name: "city", weight: 0.15 },
          { name: "state_abbr", weight: 0.05 },
        ],
        threshold: 0.3,
        ignoreLocation: true,
        useTokenSearch: true,
        tokenMatch: "all",
      }),
    [universities],
  );

  const results = useMemo(
    function findMatchingUniversities() {
      const query = search.trim();

      return query
        ? fuse.search(query, { limit: 10 }).map((result) => result.item)
        : [];
    },
    [fuse, search],
  );

  // Avoid blur-based dismissal: iOS Safari can remove a result before its
  // click handler fires when the search input loses focus.
  useEffect(function dismissSearchOnOutsidePointerDown() {
    function handlePointerDown(event: PointerEvent) {
      if (
        event.target instanceof Node &&
        searchRef.current &&
        !searchRef.current.contains(event.target)
      ) {
        setIsOpen(false);
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, []);

  function openSearch() {
    setIsOpen(true);
  }

  function handleSearchChange(event: React.ChangeEvent<HTMLInputElement>) {
    setQuery(event.target.value);
    setIsOpen(true);
  }

  function handleSearchKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape" && isOpen && dismissOnEscape) {
      event.preventDefault();
      inputRef.current?.focus();
      setIsOpen(false);
    }
  }

  function handleUniversitySelect(university: University) {
    setQuery(null);
    setIsOpen(false);
    onSelect(university);
  }

  return (
    <section className="university-search">
      <div
        ref={searchRef}
        className="container university-search-control"
        onKeyDown={handleSearchKeyDown}
      >
        <Search className="university-search-icon" size={18} aria-hidden="true" />
        <input
          ref={inputRef}
          autoFocus={autoFocus}
          className="university-search-input"
          type="search"
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          aria-label="Search universities"
          placeholder="Search universities..."
          value={search}
          onFocus={openSearch}
          onClick={openSearch}
          onChange={handleSearchChange}
        />

        {isOpen && search.trim() && (!selectedUniversity || isEditing) && (
          <ul>
            {results.map((university) => (
              <li key={university.unitid}>
                <button
                  type="button"
                  onClick={() => handleUniversitySelect(university)}
                >
                  {university.inst_name} — {university.city},{" "}
                  {university.state_abbr}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

export default UniversitySearch;
