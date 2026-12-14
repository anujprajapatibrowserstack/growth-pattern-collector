import { useEffect, useMemo, useRef, useState } from "react";
import {
  Building2,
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
} from "../components/kit";
import {
  FilterTabs,
  LeftRail,
  PageHeading,
  RailItem,
  RailSection,
} from "../components/bstack-shell";
import { GrowthLegend } from "../components/growth-education";
import {
  growthCategories,
  growthCategoryById,
  type GrowthCategoryId,
} from "../growth/taxonomy";
import { experiments, type Experiment, type ExperimentType } from "./registry";
import { ExperimentPreview } from "./experiment-preview";
import { searchDescriptions } from "./descriptions";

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
const addedDateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});
export function formatAdded(date: string) {
  return addedDateFormat.format(new Date(date));
}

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
  const params = new URLSearchParams(location.search);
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

function GoalBadge({ goal }: { goal: GrowthCategoryId }) {
  const Icon = goalIcons[goal];
  return (
    <span className="growth-scope inline-flex items-center gap-1 rounded-md bg-secondary px-2 py-0.5 text-xs font-medium leading-4 text-secondary-foreground">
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
      <div className="experiment-thumbnail border-b border-border bg-surface-sunken p-4">
        <div className="aspect-[12/7]">
          <ExperimentPreview kind={experiment.preview} />
        </div>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <p className="text-xs font-medium text-muted-foreground">
          {experiment.sourceName}
          <span aria-hidden="true"> · </span>
          {typeLabels[experiment.type]}
        </p>
        <h2
          id={`${experiment.id}-title`}
          className="mt-1 text-base font-semibold leading-6"
        >
          <a
            href={experimentLink(experiment, filters)}
            className="rounded-sm after:absolute after:inset-0 after:content-[''] group-hover:text-link focus-visible:outline-offset-4"
          >
            {experiment.title}
          </a>
        </h2>
        <p className="mt-1 text-sm leading-5 text-muted-foreground">
          {experiment.summary}
        </p>
        <div className="mt-auto flex flex-wrap items-center gap-2 pt-4">
          <GoalBadge goal={experiment.growth.primary} />
          <span className="ml-auto text-xs text-foreground-subtle">
            Added{" "}
            <time dateTime={experiment.addedAt}>
              {formatAdded(experiment.addedAt)}
            </time>
          </span>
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
    if (new URLSearchParams(location.search).has("audit"))
      params.set("audit", "1");
    history.replaceState(history.state, "", `?${params}`);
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
  const latest = activeExperiments.reduce(
    (date, experiment) =>
      experiment.updatedAt > date ? experiment.updatedAt : date,
    "",
  );

  return (
    <div className="flex min-h-[calc(100dvh-3.5rem)]">
      <LeftRail label="Filter patterns">
        <RailSection title="Growth goal">
          <RailItem
            icon={<LayoutGrid aria-hidden="true" />}
            label="All goals"
            count={goalPool.length}
            active={filters.goal === "all"}
            onSelect={() => update({ goal: "all" })}
          />
          {goalOptions.map(({ id, label, count }) => {
            const Icon = goalIcons[id];
            return (
              <RailItem
                key={id}
                icon={<Icon aria-hidden="true" />}
                label={label}
                count={count}
                active={filters.goal === id}
                onSelect={() => update({ goal: id })}
              />
            );
          })}
        </RailSection>
        <div className="mx-4 border-t border-border" />
        <RailSection title="Company">
          <RailItem
            icon={<Building2 aria-hidden="true" />}
            label="All companies"
            count={sourcePool.length}
            active={filters.source === "all"}
            onSelect={() => update({ source: "all" })}
          />
          {sourceOptions.map(({ source, count }) => (
            <RailItem
              key={source}
              icon={
                <span
                  aria-hidden="true"
                  className="grid size-[18px] place-items-center rounded-sm bg-secondary text-[10px] font-semibold text-secondary-foreground"
                >
                  {source.slice(0, 1)}
                </span>
              }
              label={source}
              count={count}
              active={filters.source === source}
              onSelect={() => update({ source })}
            />
          ))}
        </RailSection>
      </LeftRail>

      <main id="main-content" className="min-w-0 flex-1">
        <PageHeading
          title="Growth patterns"
          description="Interactive wireframes of how real products encourage sign-ups, upgrades, referrals and continued use. Amber marks the growth pattern; the rest is product context."
          meta={
            <>
              <span>{activeExperiments.length} patterns</span>
              <span>{sources.length} companies</span>
              <span>
                Updated <time dateTime={latest}>{formatAdded(latest)}</time>
              </span>
            </>
          }
          tabs={
            <FilterTabs
              label="Format"
              value={filters.type}
              onChange={(type) => update({ type })}
              options={[
                {
                  value: "all" as const,
                  label: "All formats",
                  count: typePool.length,
                },
                ...types.map((type) => ({
                  value: type,
                  label: typeLabels[type],
                  count: typePool.filter(
                    (experiment) => experiment.type === type,
                  ).length,
                })),
              ]}
            />
          }
        />

        <div className="px-4 py-5 sm:px-6">
          <div className="flex flex-wrap items-center gap-3">
            <form
              role="search"
              aria-label="Search patterns"
              onSubmit={(event) => event.preventDefault()}
              className="relative w-full sm:w-80"
            >
              <label htmlFor="experiment-search" className="sr-only">
                Search patterns
              </label>
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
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
                placeholder="Search by company, feature or goal"
                className="pl-9 pr-9 [&::-webkit-search-cancel-button]:hidden"
              />
              {filters.query && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => {
                    update({ query: "", sort: "recent" });
                    searchInput.current?.focus();
                  }}
                  className="absolute right-1.5 top-1/2 grid size-7 -translate-y-1/2 place-items-center rounded-md text-muted-foreground hover:bg-secondary hover:text-foreground"
                >
                  <X className="size-4" aria-hidden="true" />
                </button>
              )}
            </form>

            <div className="grid w-full grid-cols-2 gap-3 sm:w-auto lg:hidden">
              <Select
                value={filters.goal}
                onValueChange={(goal) =>
                  update({ goal: goal as Filters["goal"] })
                }
              >
                <SelectTrigger aria-label="Growth goal" className="sm:w-44">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All goals</SelectItem>
                  {goalOptions.map(({ id, label, count }) => (
                    <SelectItem key={id} value={id}>
                      {label} ({count})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select
                value={filters.source}
                onValueChange={(source) => update({ source })}
              >
                <SelectTrigger aria-label="Company" className="sm:w-44">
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

            <p role="status" className="text-sm text-muted-foreground">
              {results.length} {results.length === 1 ? "pattern" : "patterns"}
              {filters.query.trim() && " matching your search"}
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

            <div className="flex w-full flex-wrap items-center justify-between gap-x-6 gap-y-2 sm:ml-auto sm:w-auto">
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
            <div className="mt-5 grid items-stretch gap-5 md:grid-cols-2 xl:grid-cols-3">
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
              className="mt-5 rounded-lg border border-dashed border-border-strong bg-card px-5 py-14 text-center"
              aria-labelledby="no-results-title"
            >
              <Search
                aria-hidden="true"
                className="mx-auto mb-3 size-6 text-muted-foreground"
              />
              <h2 id="no-results-title" className="text-base font-semibold">
                {filters.query.trim()
                  ? `No patterns match “${filters.query.trim()}”`
                  : "No patterns match these filters"}
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Try another search, or clear the filters to see every pattern.
              </p>
              <Button
                className="mt-4"
                variant="outline"
                onClick={() => setFilters(defaults)}
              >
                Clear search and filters
              </Button>
            </section>
          )}
        </div>
      </main>
    </div>
  );
}
