import { Link } from "react-router";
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

const cardClass = "space-y-2.5 rounded-2xl border border-[#34343a] bg-[#212125] px-4 py-3.5";
const linkClass = "inline-flex min-h-11 items-center text-sm font-semibold text-[#e3b05b] hover:underline";

/** One screen that shows the state of every feature, so a single screenshot of it is enough to see them all. */
export const Home = () => {
    const t = useT();
    const locale = useLocale();

    const progress = useCampaignStore((state) => state.progress);
    const skipped = useCampaignStore((state) => state.skipped);
    const toggle = useCampaignStore((state) => state.toggle);
    const toggleSkip = useCampaignStore((state) => state.toggleSkip);
    const characters = useResistanceStore((state) => state.characters);
    const selectedId = useResistanceStore((state) => state.selectedId);
    const target = useResistanceStore((state) => state.target);
    const builds = useBuildStore((state) => state.builds);

    const next = getNextQuest(acts, progress, skipped);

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
            <section className="space-y-3 rounded-2xl border border-[#34343a] bg-[#212125] p-4" aria-labelledby="home-next">
                <div className="flex items-baseline justify-between gap-2">
                    <h2 id="home-next" className="text-xs font-semibold tracking-widest text-[#e3b05b] uppercase">
                        {t("home.nextUp")}
                        {next && ` · ${localize(next.act.name, locale)}`}
                    </h2>
                    <span className="text-xs text-[#a9a6a1]">{t("home.questsDone", { done, total: questTotal })}</span>
                </div>
                {next === undefined ? (
                    <p className="text-lg font-semibold">{t("home.allDone")}</p>
                ) : (
                    <>
                        <div className="space-y-1">
                            <p className="text-2xl leading-tight font-bold">{localize(next.quest.name, locale)}</p>
                            {(next.quest.zone ?? next.quest.notes) && (
                                <p className="text-[#a9a6a1]">{localize((next.quest.zone ?? next.quest.notes)!, locale)}</p>
                            )}
                        </div>
                        {next.quest.rewards.length > 0 && (
                            <ul className="flex flex-wrap gap-2">
                                {next.quest.rewards.map((reward, index) => (
                                    <li
                                        key={index}
                                        className={`rounded-md px-2.5 py-1.5 text-sm ${reward.kind === "passive-point" ? "bg-[#3a2f17] font-semibold text-[#f0c47a]" : "bg-[#2a2a2f] text-[#e8e6e3]"}`}
                                    >
                                        {localize(reward.description, locale)}
                                    </li>
                                ))}
                            </ul>
                        )}
                        <button
                            type="button"
                            onClick={() => toggle(next.quest.id)}
                            className="min-h-13 w-full rounded-xl bg-[#e3b05b] text-[17px] font-bold text-[#1a1407] active:bg-[#f0c47a]"
                        >
                            {t("common.markDone")}
                        </button>
                        <button
                            type="button"
                            onClick={() => toggleSkip(next.quest.id)}
                            disabled={skipped[next.quest.id] === true}
                            className="min-h-11 w-full rounded-xl bg-[#2a2a2f] text-[15px] font-semibold text-[#e8e6e3] disabled:opacity-40"
                        >
                            {t("campaign.skip")}
                        </button>
                    </>
                )}
            </section>

            <section className={cardClass} aria-labelledby="home-campaign">
                <h2 id="home-campaign" className="font-semibold">
                    {t("nav.campaign")}
                </h2>
                <ul className="grid grid-cols-2 gap-x-4 gap-y-2.5">
                    {acts.map((act) => {
                        const stats = getActProgress(act, progress);
                        return (
                            <li key={act.id} className="space-y-1">
                                <div className="flex justify-between text-[13px]">
                                    <span>{localize(act.name, locale)}</span>
                                    <span className="text-[#a9a6a1]">
                                        {stats.done}/{stats.total}
                                    </span>
                                </div>
                                <div
                                    role="progressbar"
                                    aria-label={localize(act.name, locale)}
                                    aria-valuemin={0}
                                    aria-valuemax={100}
                                    aria-valuenow={stats.percent}
                                    className="h-2 overflow-hidden rounded bg-[#34343a]"
                                >
                                    <div className="h-full rounded bg-[#e3b05b]" style={{ width: `${stats.percent}%` }} />
                                </div>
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
                    <>
                        <p className="text-xs text-[#a9a6a1]">
                            {character.name} · {localize(worst.stage.label, locale)} · {t("res.target", { cap: target })}
                        </p>
                        <ul className="grid grid-cols-4 gap-2">
                            {ELEMENTS.map((element) => {
                                const summary = getStageSummary(character, worst.stage, target)[element];
                                const short = summary.status === "short";
                                return (
                                    <li key={element} className="rounded-lg bg-[#2a2a2f] px-1.5 py-2 text-center">
                                        <div className="text-xs text-[#a9a6a1]">{t(`res.${element}`)}</div>
                                        <div className="text-xl font-bold">{summary.effective}</div>
                                        <div className={`text-xs font-semibold ${short ? "text-[#d9877f]" : "text-[#8dbf9b]"}`}>
                                            {short ? `−${Math.abs(summary.delta)}` : `✓ ${summary.delta > 0 ? `+${summary.delta}` : "OK"}`}
                                        </div>
                                    </li>
                                );
                            })}
                        </ul>
                    </>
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
