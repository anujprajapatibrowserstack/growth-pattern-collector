import { existsSync, readFileSync, realpathSync } from "node:fs";
import { readFile, realpath } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import type { Plugin } from "vite";

const screenshotFiles = [
  "01-home.jpg",
  "02-speech-settings.jpg",
  "03-model-selection.jpg",
  "04-account-upgrade.jpg",
  "05-plans-monthly.jpg",
  "06-plans-yearly.jpg",
  "07-annual-upgrade-intercept.jpg",
  "08-upgrade-confirmation.jpg",
  "09-basic-seats-invite.jpg",
  "10-create-voice-pathways.jpg",
  "11-voice-design-starters.jpg",
  "12-instant-clone-onboarding.jpg",
  "13-voice-library-discovery.jpg",
  "14-studio-inspirations.jpg",
  "15-studio-template-project.jpg",
  "16-studio-sharing.jpg",
  "17-studio-export-options.jpg",
  "18-flows-feature-intro.jpg",
  "19-music-discovery.jpg",
  "20-sound-effects-starters.jpg",
  "21-image-video-entry.jpg",
  "22-image-video-discovery.jpg",
  "23-dubbing-launch.jpg",
  "24-audiobook-pathways.jpg",
  "25-audiobook-setup.jpg",
  "26-publish-to-reader.jpg",
  "27-transcription-setup.jpg",
  "28-creative-chat-entry.jpg",
  "29-voice-earnings-entry.jpg",
  "30-voice-supply-opportunities.jpg",
  "31-affiliate-program.jpg",
  "32-platform-switcher.jpg",
  "33-agents-get-started.jpg",
  "34-developer-quickstart.jpg",
  "35-api-credit-topup.jpg",
  "36-api-auto-topup.jpg",
  "37-api-plan-ladder.jpg",
  "38-agents-plan-ladder.jpg",
];

const downloads = new Map([
  ["catalog.json", "application/json"],
  ["coverage.json", "application/json"],
  ["evidence-index.json", "application/json"],
  ["elevenlabs-growth-patterns.csv", "text/csv; charset=utf-8"],
  ["elevenlabs-growth-patterns.html", "text/html; charset=utf-8"],
  ["elevenlabs-growth-patterns-evidence.zip", "application/zip"],
  ["README.txt", "text/plain; charset=utf-8"],
]);
const sources = [
  {
    id: "gamma-growth-2026-10-13",
    screenshots: new Set([
      "01-home.jpg",
      "04-folder-promotion.jpg",
      "10-create-folder-1440.jpg",
      "11-invite-email-1440.jpg",
      "12-invite-link-1440.jpg",
      "13-private-folder-1440.jpg",
      "14-folder-share-1440.jpg",
      "15-folder-permissions-1440.jpg",
    ]),
    downloads: new Map<string, string>(),
  },
  {
    id: "tally-growth-2026-10-13",
    screenshots: new Set(["04-home-1440.jpg", "05-workspace-upgrade-1440.jpg"]),
    downloads: new Map<string, string>(),
  },
  {
    id: "linear-growth-2026-10-13",
    screenshots: new Set([
      "01-demo-entry.jpg",
      "02-welcome-guide.jpg",
      "03-sample-issues.jpg",
      "04-sample-issue.jpg",
      "05-status-options.jpg",
      "06-demo-result.jpg",
      "07-signup-handoff.jpg",
    ]),
    downloads: new Map<string, string>(),
  },

  {
    id: "gamma",
    screenshots: new Set([
      "04-gamma-five-announcement.jpg",
      "05-gamma-five-tour.jpg",
      "06-gamma-five-agent.jpg",
      "07-gamma-five-import.jpg",
      "08-gamma-five-connect.jpg",
      "09-gamma-five-more.jpg",
      "10-welcome-coach.jpg",
      "11-credit-balance.jpg",
      "12-referral-credits.jpg",
      "13-plans-annual.jpg",
      "14-plans-monthly.jpg",
      "15-plans-business.jpg",
      "16-home-context.jpg",
    ]),
    downloads: new Map<string, string>(),
  },

  {
    id: "tally",
    screenshots: new Set([
      "01-referral-invite.jpg",
      "02-referral-how-it-works.jpg",
      "03-referral-rewards.jpg",
      "04-plans-monthly.jpg",
      "05-plans-yearly.jpg",
      "06-domains-empty.jpg",
      "07-domains-plan-gate.jpg",
      "08-community-promotions.jpg",
    ]),
    downloads: new Map<string, string>(),
  },
  { id: "elevenlabs", screenshots: new Set(screenshotFiles), downloads },
  {
    id: "cloudflare",
    screenshots: new Set([
      "01-account-home.jpg",
      "02-agent-prompt-copied.jpg",
      "03-workers-plans.jpg",
      "04-workers-checkout-boundary.jpg",
      "05-workers-usage.jpg",
      "06-containers-gate.jpg",
      "07-containers-checkout-boundary.jpg",
      "08-workers-comparison-scroll.jpg",
      "09-workers-highlights.jpg",
      "10-event-home-entry.jpg",
      "11-event-home-banner.jpg",
      "12-event-destination.jpg",
      "13-event-tickets.jpg",
    ]),
    downloads: new Map<string, string>(),
  },
];
const localHosts = new Set(["127.0.0.1", "localhost", "[::1]"]);

/**
 * Authenticated research media is local-only. Nothing is emitted by a build,
 * and configurePreview deliberately has no equivalent middleware.
 * Restore missing originals from the authorized saved research archive into
 * the matching allowlisted local-references source; never fetch authenticated assets automatically.
 */
export function privateReferencePlugin(): Plugin {
  return {
    name: "blueprint-private-references",
    apply: "serve",
    configureServer(server) {
      const route = `${server.config.base}__private-references/`;

      server.middlewares.use(async (request, response, next) => {
        const pathname = request.url?.split("?")[0] ?? "";
        if (!pathname.startsWith(route)) return next();

        response.setHeader("Cache-Control", "private, no-store");
        response.setHeader("X-Content-Type-Options", "nosniff");
        response.setHeader("Cross-Origin-Resource-Policy", "same-origin");
        response.setHeader("Referrer-Policy", "no-referrer");
        function send(code: number, message: string) {
          response.statusCode = code;
          response.setHeader("Content-Type", "text/plain; charset=utf-8");
          response.end(request.method === "HEAD" ? undefined : message);
        }

        if (request.method !== "GET" && request.method !== "HEAD") {
          response.setHeader("Allow", "GET, HEAD");
          return send(405, "Private references are read-only.");
        }

        try {
          const host = new URL(`http://${request.headers.host ?? ""}`);
          if (!localHosts.has(host.hostname))
            return send(403, "Private references are available locally only.");
          const origin = request.headers.origin;
          if (origin && new URL(origin).origin !== host.origin)
            return send(403, "Private references require the local origin.");
          if (request.headers["sec-fetch-site"] === "cross-site")
            return send(403, "Private references require the local origin.");
        } catch {
          return send(403, "Private references require the local origin.");
        }

        // Exact unencoded filenames only: no traversal, nested paths, listing,
        // or new file access merely because something is copied to this folder.
        const source = sources.find((entry) =>
          pathname.startsWith(`${route}${entry.id}/`),
        );
        if (!source) return send(404, "Reference not found.");
        const filename = pathname.slice(`${route}${source.id}/`.length);
        if (
          !source.screenshots.has(filename) &&
          !source.downloads.has(filename)
        )
          return send(404, "Reference not found.");

        try {
          const directory = resolve(
            server.config.root,
            "local-references",
            source.id,
          );
          const actualDirectory = await realpath(directory);
          const file = await realpath(resolve(directory, filename));
          if (dirname(file) !== actualDirectory)
            return send(404, "Reference not found.");
          const body = await readFile(file);
          response.setHeader(
            "Content-Type",
            source.screenshots.has(filename)
              ? "image/jpeg"
              : source.downloads.get(filename)!,
          );
          response.setHeader("Content-Length", body.byteLength);
          if (source.downloads.has(filename)) {
            response.setHeader(
              "Content-Disposition",
              `attachment; filename="${filename}"`,
            );
            response.setHeader("Content-Security-Policy", "sandbox");
          }
          response.end(request.method === "HEAD" ? undefined : body);
        } catch {
          send(404, "Reference unavailable on this device.");
        }
      });
    },
  };
}

/**
 * Which private captures this build can show. The dev server serves them all.
 * The public build includes none. The private Claude artifact build
 * (VITE_INCLUDE_PRIVATE=1, authorized by Anuj) copies the allowlisted
 * screenshots present in local-references/ into the bundle; downloads and
 * unlisted files never ship.
 */
export function privateReferenceIncludes(): Plugin {
  let included: { path: string; file: string }[] = [];
  return {
    name: "blueprint-private-reference-includes",
    config(config, env) {
      const root = resolve(config.root ?? process.cwd());
      if (env.command === "serve")
        return { define: { __PRIVATE_REFERENCES__: "null" } };
      included = [];
      if (process.env.VITE_INCLUDE_PRIVATE === "1") {
        for (const source of sources) {
          const directory = resolve(root, "local-references", source.id);
          if (!existsSync(directory)) continue;
          const actualDirectory = realpathSync(directory);
          for (const name of [...source.screenshots].sort()) {
            const candidate = resolve(directory, name);
            if (!existsSync(candidate)) continue;
            const file = realpathSync(candidate);
            if (dirname(file) !== actualDirectory) continue;
            included.push({
              path: `__private-references/${source.id}/${name}`,
              file,
            });
          }
        }
      }
      return {
        define: {
          __PRIVATE_REFERENCES__: JSON.stringify(
            included.map((entry) => entry.path),
          ),
        },
      };
    },
    generateBundle() {
      for (const entry of included)
        this.emitFile({
          type: "asset",
          fileName: entry.path,
          source: readFileSync(entry.file),
        });
    },
  };
}
