import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  CreditCard,
  LayoutGrid,
  MousePointerClick,
  RotateCcw,
  Search,
  Share2,
  ShieldCheck,
  TrendingUp,
  UserPlus,
  X,
  Zap,
} from "lucide-react";
import {
  Button,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  cn,
} from "../components/kit";
import { GrowthLegend } from "../components/growth-education";
import {
  growthCategories,
  growthCategoryById,
  type GrowthCategoryId,
} from "../growth/taxonomy";
import { experiments, type Experiment, type ExperimentType } from "./registry";
import { ExperimentPreview } from "./experiment-preview";
import { searchDescriptions } from "./descriptions";
import { replaceRoute, routeParams } from "../route";

const types: ExperimentType[] = ["Screen", "Flow", "Experience"];
const typeLabels: Record<ExperimentType, string> = {
  Screen: "Single screen",
  Flow: "Multi-step flow",
  Experience: "Interactive experience",
};
export const goalIcons = {
  acquisition: UserPlus,
  activation: Zap,
  engagement: MousePointerClick,
  retention: ShieldCheck,
  reactivation: RotateCcw,
  monetization: CreditCard,
  expansion: TrendingUp,
  referral: Share2,
};
const activeExperiments = experiments.filter(
  (experiment) => experiment.status !== "Archived",
);
const sources = [
  ...new Set(activeExperiments.map((experiment) => experiment.sourceName)),
].sort();
type Filters = {
  query: string;
  goal: GrowthCategoryId | "all";
  type: ExperimentType | "all";
  source: string;
  sort: "recent" | "title" | "relevance";
};
const defaults: Filters = {
  query: "",
  goal: "all",
  type: "all",
  source: "all",
  sort: "recent",
};

function readFilters(): Filters {
  const params = routeParams();
  const goal = params.get("goal");
  const type = params.get("type");
  const source = params.get("source");
  const query = (params.get("q") ?? "").slice(0, 300);
  return {
    query,
    goal: growthCategories.some((item) => item.id === goal)
      ? (goal as GrowthCategoryId)
      : "all",
    type: types.includes(type as ExperimentType)
      ? (type as ExperimentType)
      : "all",
    source: source && sources.includes(source) ? source : "all",
    sort:
      params.get("sort") === "title"
        ? "title"
        : params.get("sort") === "relevance" && query.trim()
          ? "relevance"
          : "recent",
  };
}

export function filterParams(filters: Filters) {
  const params = new URLSearchParams({ view: "experiments" });
  if (filters.query.trim()) params.set("q", filters.query);
  if (filters.goal !== "all") params.set("goal", filters.goal);
  if (filters.type !== "all") params.set("type", filters.type);
  if (filters.source !== "all") params.set("source", filters.source);
  if (
    filters.sort !== "recent" &&
    (filters.sort !== "relevance" || filters.query.trim())
  )
    params.set("sort", filters.sort);
  return params;
}

function experimentLink(experiment: Experiment, filters: Filters) {
  const params = filterParams(filters);
  params.set("experiment", experiment.id);
  return `?${params}`;
}

function searchableText(experiment: Experiment) {
  const goal = experiment.growth;
  return [
    experiment.title,
    experiment.summary,
    searchDescriptions[experiment.id] ?? "",
    experiment.sourceName,
    experiment.source,
    ...experiment.focus,
    experiment.intent,
    ...experiment.observations,
    ...experiment.preservedCopy,
    growthCategoryById[goal.primary].name,
    ...goal.secondary.map((id) => growthCategoryById[id].name),
    goal.audience,
    goal.journey,
    ...goal.mechanisms,
    goal.format,
    goal.measure,
  ]
    .join(" ")
    .toLocaleLowerCase();
}
const searchIndex = new Map(
  activeExperiments.map((experiment) => [
    experiment.id,
    searchableText(experiment),
  ]),
);

const hasGoal = (experiment: Experiment, goal: GrowthCategoryId) =>
  experiment.growth.primary === goal ||
  experiment.growth.secondary.includes(goal);

export function GoalBadge({ goal }: { goal: GrowthCategoryId }) {
  const Icon = goalIcons[goal];
  return (
    <span className="growth-scope inline-flex items-center gap-1.5 rounded-full border border-growth-border bg-secondary px-2.5 py-0.5 text-xs font-medium leading-5 text-secondary-foreground">
      <Icon className="size-3.5" aria-hidden="true" />
      {growthCategoryById[goal].shortName}
    </span>
  );
}

function ExperimentCard({
  experiment,
  filters,
}: {
  experiment: Experiment;
  filters: Filters;
}) {
  return (
    <article
      aria-labelledby={`${experiment.id}-title`}
      className="group relative flex min-w-0 flex-col overflow-hidden rounded-lg border border-border bg-card text-card-foreground shadow-sm transition-shadow duration-[var(--motion-fast)] focus-within:shadow-md hover:border-border-strong hover:shadow-md motion-reduce:transition-none"
    >
      <div className="experiment-thumbnail border-b border-border bg-surface-deep px-[9%] py-[6%]">
        <div className="aspect-[12/7]">
          <ExperimentPreview kind={experiment.preview} />
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-3 p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <h2
            id={`${experiment.id}-title`}
            className="min-w-0 flex-1 text-xl font-semibold leading-7"
          >
            <a
              href={experimentLink(experiment, filters)}
              className="rounded-sm after:absolute after:inset-0 after:content-[''] focus-visible:outline-offset-4"
            >
              {experiment.title}
            </a>
          </h2>
          <ArrowRight
            aria-hidden="true"
            className="mt-1 size-5 shrink-0 text-muted-foreground transition-transform duration-[var(--motion-fast)] group-hover:translate-x-0.5 group-hover:text-foreground motion-reduce:transition-none"
          />
        </div>
        <p className="text-sm leading-6 text-muted-foreground">
          {experiment.summary}
        </p>
        <div className="mt-auto flex flex-wrap items-center gap-2 pt-1">
          <span className="inline-flex items-center rounded-full border border-border-strong px-2.5 py-0.5 text-xs font-medium leading-5 text-foreground">
            {experiment.sourceName}
          </span>
          <GoalBadge goal={experiment.growth.primary} />
        </div>
      </div>
    </article>
  );
}

export function ExperimentDirectory() {
  const [filters, setFilters] = useState<Filters>(readFilters);
  const searchInput = useRef<HTMLInputElement>(null);
  const update = (change: Partial<Filters>) =>
    setFilters((current) => ({ ...current, ...change }));

  useEffect(() => {
    const params = filterParams(filters);
    if (routeParams().has("audit")) params.set("audit", "1");
    replaceRoute(params);
  }, [filters]);
  useEffect(() => {
    const restore = () => setFilters(readFilters());
    addEventListener("popstate", restore);
    return () => removeEventListener("popstate", restore);
  }, []);

  // Keyword matches with a simple relevance score.
  const scored = useMemo(() => {
    const query = filters.query.trim().toLocaleLowerCase();
    const terms = query.split(/\s+/).filter(Boolean);
    const scores = new Map<string, number>();
    const matches = activeExperiments.filter((experiment) => {
      if (
        !terms.every((term) => searchIndex.get(experiment.id)!.includes(term))
      )
        return false;
      const title = experiment.title.toLocaleLowerCase();
      const source = experiment.sourceName.toLocaleLowerCase();
      const summary = experiment.summary.toLocaleLowerCase();
      scores.set(
        experiment.id,
        (title === query ? 100 : title.includes(query) ? 20 : 0) +
          terms.reduce(
            (score, term) =>
              score +
              (title.includes(term) ? 5 : 0) +
              (source.includes(term) ? 4 : 0) +
              (summary.includes(term) ? 2 : 0),
            0,
          ),
      );
      return true;
    });
    return { matches, scores };
  }, [filters.query]);

  // Faceted filtering: each facet's counts reflect every other active filter.
  const facet = (except: "goal" | "type" | "source") =>
    scored.matches.filter(
      (experiment) =>
        (except === "type" ||
          filters.type === "all" ||
          experiment.type === filters.type) &&
        (except === "source" ||
          filters.source === "all" ||
          experiment.sourceName === filters.source) &&
        (except === "goal" ||
          filters.goal === "all" ||
          hasGoal(experiment, filters.goal)),
    );
  const goalPool = facet("goal");
  const sourcePool = facet("source");
  const typePool = facet("type");
  const results = goalPool
    .filter(
      (experiment) =>
        filters.goal === "all" || hasGoal(experiment, filters.goal),
    )
    .sort((a, b) =>
      filters.sort === "title"
        ? a.title.localeCompare(b.title)
        : filters.sort === "relevance"
          ? (scored.scores.get(b.id) ?? 0) - (scored.scores.get(a.id) ?? 0) ||
            a.title.localeCompare(b.title)
          : b.updatedAt.localeCompare(a.updatedAt) ||
            a.title.localeCompare(b.title),
    );
  const goalOptions = growthCategories
    .map(({ id, shortName }) => ({
      id,
      label: shortName,
      count: goalPool.filter((experiment) => hasGoal(experiment, id)).length,
    }))
    .filter(
      ({ id }) =>
        activeExperiments.some((experiment) => hasGoal(experiment, id)) ||
        filters.goal === id,
    );
  const sourceOptions = sources.map((source) => ({
    source,
    count: sourcePool.filter((experiment) => experiment.sourceName === source)
      .length,
  }));
  const filtered = Boolean(
    filters.query.trim() ||
    filters.type !== "all" ||
    filters.goal !== "all" ||
    filters.source !== "all",
  );
  const stageCards = [
    {
      id: "all" as const,
      label: "All stages",
      icon: LayoutGrid,
      count: goalPool.length,
    },
    ...goalOptions.map((option) => ({ ...option, icon: goalIcons[option.id] })),
  ];

  return (
    <main
      id="main-content"
      className="mx-auto w-full max-w-[1200px] px-4 pb-16 pt-8 sm:px-6 lg:pt-12"
    >
      <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
        Growth patterns
      </h1>
      <p className="mt-3 max-w-2xl text-base leading-7 text-muted-foreground">
        How real products encourage sign-ups, upgrades, referrals and continued
        use.
      </p>

      <form
        role="search"
        aria-label="Search patterns"
        onSubmit={(event) => event.preventDefault()}
        className="relative mt-8"
      >
        <label htmlFor="experiment-search" className="sr-only">
          Search patterns
        </label>
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted-foreground"
        />
        <Input
          id="experiment-search"
          ref={searchInput}
          type="search"
          value={filters.query}
          maxLength={300}
          autoComplete="off"
          onChange={(event) =>
            update({
              query: event.target.value,
              ...(event.target.value.trim()
                ? filters.sort === "recent" && !filters.query.trim()
                  ? { sort: "relevance" }
                  : {}
                : { sort: "recent" }),
            })
          }
          placeholder="Search patterns, e.g. compare plans"
          className="h-14 rounded-lg pl-12 pr-12 text-base [&::-webkit-search-cancel-button]:hidden"
        />
        {filters.query && (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => {
              update({ query: "", sort: "recent" });
              searchInput.current?.focus();
            }}
            className="absolute right-2.5 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-md text-muted-foreground hover:bg-secondary hover:text-foreground"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        )}
      </form>

      <div
        role="group"
        aria-label="Funnel stage"
        className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7"
      >
        {stageCards.map(({ id, label, icon: Icon, count }) => {
          const active = filters.goal === id;
          return (
            <button
              key={id}
              type="button"
              aria-pressed={active}
              onClick={() => update({ goal: id })}
              className={cn(
                "flex min-h-24 flex-col items-center justify-center gap-2 rounded-lg border px-2 py-4 text-center shadow-sm transition-colors duration-[var(--motion-fast)] motion-reduce:transition-none",
                active
                  ? "border-primary bg-selected text-selected-foreground"
                  : "border-border bg-card text-card-foreground hover:border-border-strong hover:bg-surface-sunken",
              )}
            >
              <Icon className="size-6" aria-hidden="true" />
              <span className="text-sm font-semibold">
                {label}
                <span
                  className={cn(
                    "ml-1.5 font-normal tabular-nums",
                    active
                      ? "text-selected-foreground"
                      : "text-muted-foreground",
                  )}
                >
                  {count}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:w-[calc(4/7*100%-0.375rem)]">
        <div>
          <label
            htmlFor="experiment-company"
            className="mb-1.5 block text-sm font-medium text-foreground"
          >
            Company
          </label>
          <Select
            value={filters.source}
            onValueChange={(source) => update({ source })}
          >
            <SelectTrigger id="experiment-company">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All companies</SelectItem>
              {sourceOptions.map(({ source, count }) => (
                <SelectItem key={source} value={source}>
                  {source} ({count})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <label
            htmlFor="experiment-format"
            className="mb-1.5 block text-sm font-medium text-foreground"
          >
            Format
          </label>
          <Select
            value={filters.type}
            onValueChange={(type) => update({ type: type as Filters["type"] })}
          >
            <SelectTrigger id="experiment-format">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All formats</SelectItem>
              {types.map((type) => (
                <SelectItem key={type} value={type}>
                  {typeLabels[type]} (
                  {
                    typePool.filter((experiment) => experiment.type === type)
                      .length
                  }
                  )
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3">
        <p role="status" className="text-sm text-muted-foreground">
          {results.length} {results.length === 1 ? "pattern" : "patterns"}
        </p>
        {filtered && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setFilters(defaults)}
          >
            <X aria-hidden="true" />
            Clear all
          </Button>
        )}
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 sm:ml-auto">
          <GrowthLegend />
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <label htmlFor="experiment-sort">Sort</label>
            <Select
              value={filters.sort}
              onValueChange={(sort) =>
                update({ sort: sort as Filters["sort"] })
              }
            >
              <SelectTrigger id="experiment-sort" className="w-auto">
                <SelectValue />
              </SelectTrigger>
              <SelectContent align="end">
                {filters.query.trim() && (
                  <SelectItem value="relevance">Best match</SelectItem>
                )}
                <SelectItem value="recent">Recently updated</SelectItem>
                <SelectItem value="title">Name A–Z</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {results.length ? (
        <div className="mt-4 grid items-stretch gap-6 md:grid-cols-2">
          {results.map((experiment) => (
            <ExperimentCard
              key={experiment.id}
              experiment={experiment}
              filters={filters}
            />
          ))}
        </div>
      ) : (
        <section
          className="mt-4 rounded-lg border border-dashed border-border-strong bg-card px-5 py-14 text-center"
          aria-labelledby="no-results-title"
        >
          <h2 id="no-results-title" className="text-base font-semibold">
            No patterns match
          </h2>
          <Button
            className="mt-4"
            variant="outline"
            onClick={() => setFilters(defaults)}
          >
            Clear search and filters
          </Button>
        </section>
      )}
    </main>
  );
}
