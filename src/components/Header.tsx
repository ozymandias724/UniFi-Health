import { Menu, X } from "lucide-react";
/*
 * Shared header and responsive navigation. A native modal dialog provides the
 * menu on every screen size; CSS makes it full-screen on mobile and a drawer
 * on desktop. Navigation, Escape, the close button, and backdrop clicks close
 * it. While open, page scrolling is locked and restored on cleanup.
 */
import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router";

function Header() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [isOpen, setIsOpen] = useState(false);

  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const navigationParams = new URLSearchParams();

  for (const key of ["unitid", "year"]) {
    const value = searchParams.get(key);

    if (value !== null) {
      navigationParams.set(key, value);
    }
  }

  const search = navigationParams.toString();

  const explorerLink = {
    pathname: "/",
    search,
  };

  const mapLink = {
    pathname: "/map-view",
    search,
  };

  // Also close the menu when browser history changes the current route.
  useEffect(() => {
    dialogRef.current?.close();
  }, [location]);

  useEffect(() => {
    if (!isOpen) return;

    const root = document.documentElement;
    const body = document.body;
    const previousRootOverflow = root.style.overflow;
    const previousBodyOverflow = body.style.overflow;
    root.style.overflow = "hidden";
    body.style.overflow = "hidden";

    return () => {
      root.style.overflow = previousRootOverflow;
      body.style.overflow = previousBodyOverflow;
    };
  }, [isOpen]);

  function openMenu() {
    const dialog = dialogRef.current;
    if (!dialog || dialog.open) return;
    dialog.showModal();
    setIsOpen(true);
  }

  function closeMenu() {
    dialogRef.current?.close();
  }

  return (
    <header className="site-header">
      <div className="container">
        <Link className="site-brand" to="/">
          UniFi Health
        </Link>
        <div className="header-actions">
          <button
            className="nav-icon-button"
            type="button"
            aria-label="Open navigation menu"
            aria-haspopup="dialog"
            aria-controls="site-navigation"
            aria-expanded={isOpen}
            onClick={openMenu}
          >
            <Menu aria-hidden="true" />
          </button>
        </div>
      </div>

      <dialog
        ref={dialogRef}
        id="site-navigation"
        className="site-nav-dialog"
        aria-label="Navigation menu"
        onClose={() => setIsOpen(dialogRef.current?.open ?? false)}
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            event.preventDefault();
            closeMenu();
          }
        }}
        onClick={(event) => {
          if (event.target !== event.currentTarget) return;
          const bounds = event.currentTarget.getBoundingClientRect();
          if (
            event.clientX < bounds.left ||
            event.clientX > bounds.right ||
            event.clientY < bounds.top ||
            event.clientY > bounds.bottom
          ) {
            closeMenu();
          }
        }}
      >
        <button
          className="nav-icon-button site-nav-close"
          type="button"
          aria-label="Close navigation menu"
          onClick={closeMenu}
          autoFocus
        >
          <X aria-hidden="true" />
        </button>

        <nav aria-label="Main navigation">
          <Link to={explorerLink} onClick={closeMenu}>
            Financial Explorer
          </Link>
          <Link to={mapLink} onClick={closeMenu}>
            Map View
          </Link>
          <Link to={{ pathname: "/compare", search: searchParams.has("year") ? `?year=${searchParams.get("year")}` : "" }} onClick={closeMenu}>
            Compare Universities
          </Link>
          <Link to="/history" onClick={closeMenu}>
            Historical Compare
          </Link>
          <Link to="/trends" onClick={closeMenu}>
            Higher Education Trends
          </Link>
        </nav>
      </dialog>
    </header>
  );
}

export default Header;
