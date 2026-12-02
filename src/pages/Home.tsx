import { Link } from "react-router";
import { ProgressBar } from "../components/ProgressBar";
import { acts } from "../data";
import resistanceJson from "../data/resistance.json";
import { localize } from "../lib/localize";
import { getActProgress } from "../lib/progress";
import { getStageSummary } from "../lib/resistance";
import { getBestRun } from "../lib/runs";
import { formatTime, getElapsed } from "../lib/timer";
import { useNow } from "../lib/useNow";
import { useLocale, useT } from "../lib/useT";
import { useBuildStore } from "../stores/useBuildStore";
import { useCampaignStore } from "../stores/useCampaignStore";
import { useResistanceStore } from "../stores/useResistanceStore";
import { useTimerStore } from "../stores/useTimerStore";
import { ELEMENTS, type ResistanceConfig } from "../types/ResistanceTypes";

const resistance = resistanceJson as ResistanceConfig;

const cardClass = "space-y-2 rounded-lg border border-zinc-800 p-3";
const linkClass = "inline-flex min-h-11 items-center text-sm text-amber-400 hover:underline";

/** One screen that shows the state of every feature, so a single screenshot of it is enough to see them all. */
export const Home = () => {
    const t = useT();
    const locale = useLocale();

    const progress = useCampaignStore((state) => state.progress);
    const status = useTimerStore((state) => state.status);
    const startedAt = useTimerStore((state) => state.startedAt);
    const elapsedMs = useTimerStore((state) => state.elapsedMs);
    const splits = useTimerStore((state) => state.splits);
    const runs = useTimerStore((state) => state.runs);
    const characters = useResistanceStore((state) => state.characters);
    const selectedId = useResistanceStore((state) => state.selectedId);
    const target = useResistanceStore((state) => state.target);
    const builds = useBuildStore((state) => state.builds);

    const now = useNow(status === "running");
    const total = getElapsed({ status, startedAt, elapsedMs, splits }, now);
    const best = getBestRun(runs);

    const done = acts.reduce((sum, act) => sum + getActProgress(act, progress).done, 0);
    const questTotal = acts.reduce((sum, act) => sum + act.quests.length, 0);

    const character = characters.find((item) => item.id === selectedId) ?? characters[0];
    // Worst gap across the stages and elements: the number that tells you what to fix first.
    const worst = character
        ? resistance.stages
              .flatMap((stage) =>
                  ELEMENTS.map((element) => ({
                      stage,
                      element,
                      delta: getStageSummary(character, stage, target)[element].delta,
                  })),
              )
              .reduce((low, item) => (item.delta < low.delta ? item : low))
        : undefined;

    return (
        <div className="space-y-4">
            <div className="space-y-1">
                <h1 className="text-2xl font-bold">{t("home.title")}</h1>
                <p className="text-zinc-400">{t("home.tagline")}</p>
            </div>

            <section className={cardClass} aria-labelledby="home-campaign">
                <h2 id="home-campaign" className="font-semibold">
                    {t("nav.campaign")}
                </h2>
                <ProgressBar
                    progress={{
                        done,
                        total: questTotal,
                        percent: questTotal === 0 ? 0 : Math.round((done / questTotal) * 100),
                    }}
                    label={t("home.overall")}
                />
                <ul className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs text-zinc-400">
                    {acts.map((act) => {
                        const stats = getActProgress(act, progress);
                        return (
                            <li key={act.id} className="flex justify-between">
                                <span>{localize(act.name, locale)}</span>
                                <span>
                                    {stats.done}/{stats.total}
                                </span>
                            </li>
                        );
                    })}
                </ul>
                <Link to={`/${locale}/campaign`} className={linkClass}>
                    {t("home.open")}
                </Link>
            </section>

            <section className={cardClass} aria-labelledby="home-timer">
                <h2 id="home-timer" className="font-semibold">
                    {t("timer.title")}
                </h2>
                <p className="font-mono text-2xl tabular-nums">{formatTime(total)}</p>
                <p className="text-sm text-zinc-400">
                    {t(`home.timer.${status}`)}
                    {best !== undefined && ` · ${t("home.bestRun", { time: formatTime(best.totalMs) })}`}
                </p>
                <Link to={`/${locale}/tools`} className={linkClass}>
                    {t("home.open")}
                </Link>
            </section>

            <section className={cardClass} aria-labelledby="home-resistance">
                <h2 id="home-resistance" className="font-semibold">
                    {t("res.title")}
                </h2>
                {character === undefined || worst === undefined ? (
                    <p className="text-sm text-zinc-500">{t("res.noCharacters")}</p>
                ) : (
                    <p className="text-sm text-zinc-300">
                        {t("home.resWorst", {
                            name: character.name,
                            element: t(`res.${worst.element}`),
                            stage: localize(worst.stage.label, locale),
                            delta: worst.delta > 0 ? `+${worst.delta}` : worst.delta,
                        })}
                    </p>
                )}
                <Link to={`/${locale}/tools`} className={linkClass}>
                    {t("home.open")}
                </Link>
            </section>

            <section className={cardClass} aria-labelledby="home-builds">
                <h2 id="home-builds" className="font-semibold">
                    {t("builds.title")}
                </h2>
                <p className="text-sm text-zinc-300">
                    {builds.length === 0
                        ? t("builds.empty")
                        : t("home.buildsCount", { n: builds.length, name: builds[0].name })}
                </p>
                <Link to={`/${locale}/builds`} className={linkClass}>
                    {t("home.open")}
                </Link>
            </section>
        </div>
    );
};
