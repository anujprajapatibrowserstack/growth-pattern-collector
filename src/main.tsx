import React from "react";
import ReactDOM from "react-dom/client";
import "@fontsource-variable/inter";
import "./index.css";

const ExperimentsApp = React.lazy(() =>
  import("./experiments/app").then((module) => ({
    default: module.ExperimentsApp,
  })),
);

// The patterns index is the only page. Older ?view=kit, ?view=guide and
// gallery anchors resolve to it so shared links never dead-end.
ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <React.Suspense
      fallback={
        <main className="p-8 text-sm text-muted-foreground" aria-busy="true">
          Loading growth patterns…
        </main>
      }
    >
      <ExperimentsApp />
    </React.Suspense>
  </React.StrictMode>,
);
if (import.meta.env.DEV && new URLSearchParams(location.search).has("audit"))
  void import("./audit");
