/*
 * Application shell: keep the header and footer shared across routes while
 * loading each page on demand. BASE_URL keeps routes aligned with Vite's
 * deployment base when the app is hosted under a subpath.
 */
import { BrowserRouter, Routes, Route } from "react-router";
import { NuqsAdapter } from "nuqs/adapters/react-router/v7";
import { lazy, Suspense, useState } from "react";
import Header from "./components/Header";
import Footer from "./components/Footer";

const MapView = lazy(() => import("./pages/MapView"));
const Explorer = lazy(() => import("./pages/Explorer"));
const Compare = lazy(() => import("./pages/Compare"));
const HistoricalCompare = lazy(() => import("./pages/HistoricalCompare"));

const Trends = lazy(() => import("./pages/Trends"));

function App() {
  const [searchOpen, setSearchOpen] = useState(false);
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <NuqsAdapter>
        <Header searchOpen={searchOpen} setSearchOpen={setSearchOpen} />

        <Suspense fallback={<div>Loading...</div>}>
          <Routes>
            <Route path="/" element={<Explorer onSearch={() => setSearchOpen(true)} />} />
            <Route path="/map-view" element={<MapView />} />
            <Route path="/compare" element={<Compare />} />
            <Route path="/history" element={<HistoricalCompare />} />
            <Route path="/trends" element={<Trends />} />
          </Routes>
        </Suspense>

        <Footer />
      </NuqsAdapter>
    </BrowserRouter>
  );
}

export default App;
