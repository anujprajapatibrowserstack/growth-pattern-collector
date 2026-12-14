import { lazy, Suspense, useEffect } from "react";
import { SkipLink, TopNav, PRODUCT_NAME } from "../components/bstack-shell";
import { Button } from "../components/kit";
import { GrowthEducation } from "../components/growth-education";
import { ExperimentDirectory } from "./directory";
import { SteamGrowthBanners } from "./steam-growth-banners";
import { NotionFeatureModal } from "./notion-feature-modal";
import { GitHubEventBanner } from "./github-event-banner";
import { experiments } from "./registry";
import { ExperimentWorkspace } from "./experiment-workspace";
import { collectionById } from "../collections/registry";
import { inMemoryRoutes, navigate, routeHref, routeParams } from "../route";
const ElevenLabsWireframe = lazy(() =>
  import("./elevenlabs/wireframe").then((module) => ({
    default: module.ElevenLabsWireframe,
  })),
);

const CloudflareWireframe = lazy(() =>
  import("./cloudflare/wireframe").then((module) => ({
    default: module.CloudflareWireframe,
  })),
);

const GammaCollaborationWireframe = lazy(() =>
  import("./gamma-collaboration/wireframe").then((module) => ({
    default: module.GammaCollaborationWireframe,
  })),
);
const LinearWireframe = lazy(() =>
  import("./linear/wireframe").then((module) => ({
    default: module.LinearWireframe,
  })),
);

const GammaWireframe = lazy(() =>
  import("./gamma/wireframe").then((module) => ({
    default: module.GammaWireframe,
  })),
);

const TallyWireframe = lazy(() =>
  import("./tally/wireframe").then((module) => ({
    default: module.TallyWireframe,
  })),
);

function LegacyElevenLabsLink() {
  useEffect(() => {
    const params = routeParams();
    const patternId = params.get("pattern");
    if (patternId && experiments.some((entry) => entry.id === patternId)) {
      params.set("experiment", patternId);
      if (params.get("section") === "references")
        params.set("mode", "reference");
    } else {
      // The source archive is broader than the curated growth library.
      for (const key of ["experiment", "mode", "embed"]) params.delete(key);
    }
    params.set("source", "ElevenLabs");
    for (const key of ["collection", "pattern", "section", "flow"])
      params.delete(key);
    if (inMemoryRoutes) navigate(params);
    else location.replace(routeHref(params));
  }, []);
  return (
    <main id="main-content" role="status" className="p-8">
      Opening experiments…
    </main>
  );
}
const SteamWorkbench = import.meta.env.DEV
  ? lazy(() => import("./steam-workbench"))
  : null;

export function ExperimentsApp() {
  const params = routeParams();
  const id = params.get("experiment");
  const collectionId = params.get("collection");
  const embedded = params.get("embed") === "1";
  const experiment = experiments.find((entry) => entry.id === id);
  useEffect(() => {
    document.title = `${experiment ? `${experiment.title} · ${experiment.sourceName}` : PRODUCT_NAME} — BrowserStack`;
  }, [experiment]);
  const archivedElevenLabsEntry =
    id &&
    !experiment &&
    collectionById.elevenlabs.patterns.some((entry) => entry.id === id);
  if (collectionId === "elevenlabs" || archivedElevenLabsEntry)
    return <LegacyElevenLabsLink />;
  if (embedded && experiment) {
    return (
      <div className="experiment-embedded">
        <GrowthEducation experimentId={experiment.id} />
        {id === "gamma-shared-folders" ? (
          <Suspense
            fallback={
              <p role="status" className="p-8">
                Loading wireframe…
              </p>
            }
          >
            <GammaCollaborationWireframe />
          </Suspense>
        ) : id?.startsWith("linear-") ? (
          <Suspense
            fallback={
              <p role="status" className="p-8">
                Loading wireframe…
              </p>
            }
          >
            <LinearWireframe />
          </Suspense>
        ) : id?.startsWith("gamma-") ? (
          <Suspense
            fallback={
              <p role="status" className="p-8">
                Loading wireframe…
              </p>
            }
          >
            <GammaWireframe patternId={id} />
          </Suspense>
        ) : id?.startsWith("tally-") ? (
          <Suspense
            fallback={
              <p role="status" className="p-8">
                Loading wireframe…
              </p>
            }
          >
            <TallyWireframe patternId={id} title={experiment.title} />
          </Suspense>
        ) : id?.startsWith("cf-") ? (
          <Suspense
            fallback={
              <p role="status" className="p-8">
                Loading wireframe…
              </p>
            }
          >
            <CloudflareWireframe patternId={id} title={experiment.title} />
          </Suspense>
        ) : id?.startsWith("el-") ? (
          <Suspense
            fallback={
              <p role="status" className="p-8">
                Loading wireframe…
              </p>
            }
          >
            <ElevenLabsWireframe patternId={id} title={experiment.title} />
          </Suspense>
        ) : id === "notion-feature-modal" ? (
          <NotionFeatureModal embedded />
        ) : id === "github-event-banner" ? (
          <GitHubEventBanner />
        ) : id === "steam-growth-banners" &&
          SteamWorkbench &&
          params.get("tune") === "1" ? (
          <Suspense fallback={<p className="p-8">Loading local preview…</p>}>
            <SteamWorkbench embedded />
          </Suspense>
        ) : id === "steam-growth-banners" ? (
          <SteamGrowthBanners embedded />
        ) : (
          <main id="main-content" className="p-8">
            <h1 className="text-xl font-semibold">
              Wireframe not available yet
            </h1>
            <p className="mt-3 text-sm text-muted-foreground">
              This experiment’s reference is ready to explore.
            </p>
          </main>
        )}
      </div>
    );
  }
  return (
    <div className="min-h-screen bg-surface-sunken">
      <SkipLink />
      <TopNav />
      {!id ? (
        <ExperimentDirectory />
      ) : experiment ? (
        <ExperimentWorkspace key={experiment.id} experiment={experiment} />
      ) : (
        <main
          id="main-content"
          className="mx-auto max-w-2xl space-y-3 px-6 py-16"
        >
          <h1 className="text-2xl font-bold">Pattern not found</h1>
          <p className="text-sm text-muted-foreground">
            This pattern isn’t in the library. Browse every pattern to find
            another.
          </p>
          <Button asChild className="mt-2">
            <a href="?view=experiments">Browse growth patterns</a>
          </Button>
        </main>
      )}
    </div>
  );
}
