import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Maximize2, RotateCcw, Route, X } from "lucide-react";
import {
  GrowthLegend,
  isGrowthGuideMessage,
  sendGrowthGuide,
} from "../components/growth-education";
import {
  Button,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "../components/kit";
import type { Experiment } from "./registry";
import { BackLink } from "../components/bstack-shell";
import { GoalBadge } from "./directory";
import { ReferenceViewer } from "../components/reference-viewer";
import {
  experimentReferences,
  referenceAssetUrl,
  type ReferenceAsset,
} from "./reference-manifest";
import "./experiment-workspace.css";
import { frameSrc, inMemoryRoutes, replaceRoute, routeParams } from "../route";

type ViewMode = "wireframe" | "reference";

function currentMode(): ViewMode {
  return routeParams().get("mode") === "reference" ? "reference" : "wireframe";
}

function directoryHref() {
  const current = routeParams();
  const params = new URLSearchParams({ view: "experiments" });
  for (const key of ["q", "goal", "type", "source", "sort"]) {
    const value = current.get(key);
    if (value) params.set(key, value);
  }
  return `?${params}`;
}

function wireframeHref(id: string) {
  const params = new URLSearchParams({
    view: "experiments",
    experiment: id,
    embed: "1",
  });
  const current = routeParams();
  for (const key of ["q", "source", "goal", "type", "sort"]) {
    const value = current.get(key);
    if (value) params.set(key, value);
  }
  if (import.meta.env.DEV && routeParams().get("tune") === "1") {
    params.set("tune", "1");
  }
  return frameSrc(params);
}

function OriginalReference({ asset }: { asset: ReferenceAsset }) {
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const src = referenceAssetUrl(asset.src);
  return (
    <figure className="experiment-reference">
      <div className="experiment-reference-stage">
        {failed ? (
          <div className="experiment-reference-error" role="alert">
            <h2 className="text-lg font-semibold">
              The reference couldn’t load
            </h2>
            <p className="text-sm text-muted-foreground">
              Try again, or open the original file.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <Button
                variant="secondary"
                onClick={() => {
                  setFailed(false);
                  setAttempt(attempt + 1);
                }}
              >
                <RotateCcw aria-hidden="true" /> Try again
              </Button>
              <Button asChild variant="outline">
                <a href={src} target="_blank" rel="noreferrer">
                  Open file <ArrowUpRight aria-hidden="true" />
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </Button>
            </div>
          </div>
        ) : asset.kind === "video" ? (
          <video
            key={attempt}
            controls
            playsInline
            preload="metadata"
            poster={asset.poster ? referenceAssetUrl(asset.poster) : undefined}
            aria-label={asset.title}
            onError={() => setFailed(true)}
          >
            <source src={src} type="video/mp4" />
            Your browser cannot play this recording. Open the original file
            below.
          </video>
        ) : (
          <img
            key={attempt}
            src={src}
            alt={asset.alt ?? asset.title}
            onError={() => setFailed(true)}
          />
        )}
      </div>
      <figcaption className="experiment-reference-caption">
        <p className="text-sm font-medium">
          {asset.title}
          {asset.duration && (
            <span className="ml-2 font-normal text-muted-foreground">
              {asset.duration}
            </span>
          )}
        </p>
        <a
          className="experiment-file-link"
          href={src}
          target="_blank"
          rel="noreferrer"
        >
          Open original file <ArrowUpRight size={14} aria-hidden="true" />
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      </figcaption>
    </figure>
  );
}

export function ExperimentWorkspace({
  experiment,
}: {
  experiment: Experiment;
}) {
  const [mode, setMode] = useState<ViewMode>(currentMode);
  const [wireframeVisited, setWireframeVisited] = useState(
    () => currentMode() === "wireframe",
  );
  const references = experimentReferences[experiment.id] ?? [];
  const [assetId, setAssetId] = useState(
    () => routeParams().get("reference") ?? references[0]?.id ?? "",
  );
  const [restart, setRestart] = useState(0);
  const frameRef = useRef<HTMLIFrameElement>(null);
  const guideButtonRef = useRef<HTMLButtonElement>(null);
  const [guideActive, setGuideActive] = useState(false);
  const [growthCount, setGrowthCount] = useState(0);
  const selectedAsset =
    references.find((asset) => asset.id === assetId) ?? references[0];
  const frameHref = wireframeHref(experiment.id);

  useEffect(() => {
    const receive = (event: MessageEvent) => {
      if (!isGrowthGuideMessage(event, frameRef.current)) return;
      if (typeof event.data.active === "boolean")
        setGuideActive(event.data.active);
      if (typeof event.data.count === "number")
        setGrowthCount(event.data.count);
      if (event.data.focus)
        guideButtonRef.current?.focus({ preventScroll: true });
    };
    window.addEventListener("message", receive);
    return () => window.removeEventListener("message", receive);
  }, []);

  useEffect(() => {
    const syncMode = () => {
      const next = currentMode();
      setMode(next);
      if (next === "wireframe") setWireframeVisited(true);
    };
    window.addEventListener("popstate", syncMode);
    return () => window.removeEventListener("popstate", syncMode);
  }, []);

  function changeMode(value: string) {
    const next = value as ViewMode;
    if (next === "reference") sendGrowthGuide(frameRef.current, "stop");
    setMode(next);
    if (next === "wireframe") setWireframeVisited(true);
    const params = routeParams();
    if (next === "reference") params.set("mode", "reference");
    else params.delete("mode");
    replaceRoute(params);
  }

  function changeReference(value: string) {
    setAssetId(value);
    const params = routeParams();
    params.set("reference", value);
    replaceRoute(params);
  }

  return (
    <Tabs
      value={mode}
      onValueChange={changeMode}
      activationMode="manual"
      asChild
    >
      <main id="main-content" className="experiment-workspace">
        <BackLink href={directoryHref()} label="All patterns" />
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-foreground">
          {experiment.title}
        </h1>
        <p className="mt-2 max-w-3xl text-base leading-7 text-muted-foreground">
          {experiment.summary}
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center rounded-full border border-border-strong px-2.5 py-0.5 text-xs font-medium leading-5 text-foreground">
            {experiment.sourceName}
          </span>
          <GoalBadge goal={experiment.growth.primary} />
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <TabsList aria-label="Pattern view">
            <TabsTrigger value="wireframe">Wireframe</TabsTrigger>
            <TabsTrigger value="reference">Original reference</TabsTrigger>
          </TabsList>
          {mode === "wireframe" && (
            <div className="ml-auto flex flex-wrap items-center gap-1">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setGuideActive(false);
                  setGrowthCount(0);
                  setRestart((value) => value + 1);
                }}
              >
                <RotateCcw aria-hidden="true" /> Restart
              </Button>
              {inMemoryRoutes ? (
                // Hosts that own the address cannot open a new tab here.
                document.fullscreenEnabled && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="experiment-fullscreen"
                    onClick={() =>
                      void frameRef.current
                        ?.requestFullscreen()
                        .catch(() => undefined)
                    }
                  >
                    <Maximize2 aria-hidden="true" /> Full screen
                    <span className="sr-only"> wireframe</span>
                  </Button>
                )
              ) : (
                <Button
                  asChild
                  variant="ghost"
                  size="sm"
                  className="experiment-fullscreen"
                >
                  <a href={frameHref} target="_blank" rel="noreferrer">
                    <Maximize2 aria-hidden="true" /> Full screen
                    <span className="sr-only">
                      {" "}
                      wireframe (opens in a new tab)
                    </span>
                  </a>
                </Button>
              )}
            </div>
          )}
        </div>
        <div className="experiment-workspace-body">
          <TabsContent
            value="wireframe"
            forceMount
            hidden={mode !== "wireframe"}
            inert={mode !== "wireframe"}
            className="experiment-view-panel"
          >
            <div className="experiment-frame-card">
              <div className="growth-education-bar">
                <GrowthLegend />
                <div className="flex flex-wrap items-center gap-2">
                  {guideActive && (
                    <span className="growth-guide-status" role="status">
                      Guide is on
                    </span>
                  )}
                  <Button
                    ref={guideButtonRef}
                    onPointerDown={(event) => event.preventDefault()}
                    size="sm"
                    disabled={!growthCount && !guideActive}
                    onClick={() =>
                      sendGrowthGuide(
                        frameRef.current,
                        guideActive ? "stop" : "start",
                      )
                    }
                  >
                    {guideActive ? (
                      <X aria-hidden="true" />
                    ) : (
                      <Route aria-hidden="true" />
                    )}
                    {guideActive ? "End guide" : "Guide me"}
                  </Button>
                </div>
              </div>
              {wireframeVisited && (
                <iframe
                  ref={frameRef}
                  key={restart}
                  className="experiment-wireframe"
                  src={frameHref}
                  title={`${experiment.title} — interactive wireframe`}
                  onLoad={() => sendGrowthGuide(frameRef.current, "status")}
                />
              )}
            </div>
          </TabsContent>
          <TabsContent value="reference" className="experiment-view-panel">
            {references.length > 1 && (
              <div className="experiment-reference-picker">
                <label htmlFor="reference-asset">Reference</label>
                <Select
                  value={selectedAsset?.id}
                  onValueChange={changeReference}
                >
                  <SelectTrigger
                    id="reference-asset"
                    className="w-full sm:max-w-96"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {references.map((asset) => (
                      <SelectItem key={asset.id} value={asset.id}>
                        {asset.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
            {selectedAsset ? (
              selectedAsset.private ? (
                <ReferenceViewer key={selectedAsset.id} asset={selectedAsset} />
              ) : (
                <OriginalReference
                  key={selectedAsset.id}
                  asset={selectedAsset}
                />
              )
            ) : (
              <div className="experiment-reference-empty">
                <h2 className="text-lg font-semibold">No original file yet</h2>
              </div>
            )}
          </TabsContent>
        </div>
      </main>
    </Tabs>
  );
}
