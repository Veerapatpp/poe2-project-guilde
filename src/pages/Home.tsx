import { Link } from "react-router";
import { ProgressBar } from "../components/ProgressBar";
import { acts } from "../data";
import resistanceJson from "../data/resistance.json";
import { localize } from "../lib/localize";
import { getActProgress, getNextQuest } from "../lib/progress";
import { getStageSummary } from "../lib/resistance";
import { useLocale, useT } from "../lib/useT";
import { useBuildStore } from "../stores/useBuildStore";
import { useCampaignStore } from "../stores/useCampaignStore";
import { useResistanceStore } from "../stores/useResistanceStore";
import { ELEMENTS, type ResistanceConfig } from "../types/ResistanceTypes";

const resistance = resistanceJson as ResistanceConfig;

const cardClass = "space-y-2 rounded-lg border border-zinc-800 p-3";
const linkClass = "inline-flex min-h-11 items-center text-sm text-amber-400 hover:underline";

/** One screen that shows the state of every feature, so a single screenshot of it is enough to see them all. */
export const Home = () => {
    const t = useT();
    const locale = useLocale();

    const progress = useCampaignStore((state) => state.progress);
    const toggle = useCampaignStore((state) => state.toggle);
    const characters = useResistanceStore((state) => state.characters);
    const selectedId = useResistanceStore((state) => state.selectedId);
    const target = useResistanceStore((state) => state.target);
    const builds = useBuildStore((state) => state.builds);

    const next = getNextQuest(acts, progress);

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
            <section className="space-y-3 rounded-2xl border border-zinc-700 bg-zinc-900 p-4" aria-labelledby="home-next">
                <div className="flex items-baseline justify-between gap-2">
                    <h2 id="home-next" className="text-xs font-semibold tracking-widest text-amber-400 uppercase">
                        {t("home.nextUp")}
                        {next && ` · ${localize(next.act.name, locale)}`}
                    </h2>
                    <span className="text-xs text-zinc-400">{t("home.questsDone", { done, total: questTotal })}</span>
                </div>
                {next === undefined ? (
                    <p className="text-lg font-semibold">{t("home.allDone")}</p>
                ) : (
                    <>
                        <div className="space-y-1">
                            <p className="text-2xl leading-tight font-bold">{localize(next.quest.name, locale)}</p>
                            {next.quest.notes && <p className="text-zinc-400">{localize(next.quest.notes, locale)}</p>}
                        </div>
                        {next.quest.rewards.length > 0 && (
                            <ul className="flex flex-wrap gap-2">
                                {next.quest.rewards.map((reward, index) => (
                                    <li
                                        key={index}
                                        className={`rounded-md px-2.5 py-1.5 text-sm ${reward.kind === "passive-point" ? "bg-amber-950 font-semibold text-amber-300" : "bg-zinc-800 text-zinc-200"}`}
                                    >
                                        {localize(reward.description, locale)}
                                    </li>
                                ))}
                            </ul>
                        )}
                        <button
                            type="button"
                            onClick={() => toggle(next.quest.id)}
                            className="min-h-13 w-full rounded-xl bg-amber-400 text-lg font-bold text-zinc-950 active:bg-amber-300"
                        >
                            {t("common.markDone")}
                        </button>
                    </>
                )}
            </section>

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
