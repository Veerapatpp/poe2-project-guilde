// Takes ONE screenshot of the home page from a running preview server (default http://localhost:4173).
// The app starts empty, so localStorage is seeded first with sample data in the apps' real storage format;
// the screenshot shows the dashboard rendering, not real usage.
import { chromium } from "playwright";

const base = process.env.BASE_URL ?? "http://localhost:4173";
const out = process.env.OUT ?? "home.png";

const persisted = (state, version = 1) => JSON.stringify({ state, version });
const now = Date.now();

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 420, height: 1100 } });
await page.addInitScript(
    ([resistance, timer, builds, locale]) => {
        localStorage.setItem("poe2c:v1:resistance", resistance);
        localStorage.setItem("poe2c:v1:timer", timer);
        localStorage.setItem("poe2c:v1:builds", builds);
        localStorage.setItem("poe2c:v1:locale", locale);
    },
    [
        persisted({
            characters: [{ id: "c1", name: "Sample Witch", res: { fire: 60, cold: 45, lightning: 70, chaos: 10 } }],
            selectedId: "c1",
            target: 75,
        }),
        persisted(
            {
                status: "paused",
                startedAt: undefined,
                elapsedMs: 1_845_000,
                splits: [],
                runs: [{ id: "r1", finishedAt: now - 86_400_000, totalMs: 5_400_000, splits: [] }],
            },
            2,
        ),
        persisted({
            builds: [
                { id: "b1", name: "Sample Lightning Build", className: "Sorceress", mainSkill: "Spark", notes: "", createdAt: now, updatedAt: now },
            ],
        }),
        persisted({ locale: "en" }),
    ],
);
await page.goto(`${base}/en`, { waitUntil: "networkidle" });
await page.screenshot({ path: out, fullPage: true });
await browser.close();
console.log(`saved ${out}`);
