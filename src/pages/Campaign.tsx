import { useState } from "react";
import { QuestItem } from "../components/QuestItem";
import { acts } from "../data";
import { localize } from "../lib/localize";
import { getActProgress, getNextQuest } from "../lib/progress";
import { useLocale, useT } from "../lib/useT";
import { useCampaignStore } from "../stores/useCampaignStore";
import type { Act, Quest } from "../types/PoeTypes";

// Attribution is only needed while an act still holds items that are not our own.
const hasThirdParty = (act: Act) => [...act.waypoints, ...act.quests].some((item) => item.origin !== "own");

const sources = [
    ...new Map(
        acts.flatMap((act) => (hasThirdParty(act) && act.source ? [[act.source.url, act.source] as const] : [])),
    ).values(),
];

export const Campaign = () => {
    const t = useT();
    const locale = useLocale();
    const progress = useCampaignStore((state) => state.progress);
    const skipped = useCampaignStore((state) => state.skipped);
    const notes = useCampaignStore((state) => state.notes);
    const hideCompleted = useCampaignStore((state) => state.hideCompleted);
    const toggle = useCampaignStore((state) => state.toggle);
    const toggleSkip = useCampaignStore((state) => state.toggleSkip);
    const setNote = useCampaignStore((state) => state.setNote);
    const reset = useCampaignStore((state) => state.reset);
    const setHideCompleted = useCampaignStore((state) => state.setHideCompleted);

    // Open on the act the person is currently in.
    const [actId, setActId] = useState(() => getNextQuest(acts, progress, skipped)?.act.id ?? acts[0].id);
    // Two-step inline confirm instead of window.confirm, which blocks the page.
    const [confirming, setConfirming] = useState(false);

    const act = acts.find((item) => item.id === actId) ?? acts[0];
    const stats = getActProgress(act, progress);
    const waypointNames = new Map(act.waypoints.map((waypoint) => [waypoint.id, localize(waypoint.name, locale)]));
    const isDone = (quest: Quest) => progress[quest.id] === true;

    const permanent = act.quests.filter((quest) => quest.permanent === true);
    const other = act.quests.filter((quest) => quest.permanent !== true);
    const hiddenCount = hideCompleted ? act.quests.filter(isDone).length : 0;

    const handleSelectAct = (id: string) => {
        setActId(id);
        setConfirming(false);
    };

    const handleConfirmReset = () => {
        reset(act.quests.map((quest) => quest.id));
        setConfirming(false);
    };

    const renderGroup = (title: string | undefined, quests: Quest[], accent: boolean) => {
        const visible = hideCompleted ? quests.filter((quest) => !isDone(quest)) : quests;
        if (quests.length === 0) return null;
        return (
            <section className="space-y-2" key={title ?? "all"}>
                {title && (
                    <div className="flex items-baseline justify-between pt-1">
                        <h2
                            className={`text-[13px] font-semibold tracking-widest uppercase ${accent ? "text-[#e3b05b]" : "text-[#a9a6a1]"}`}
                        >
                            {title}
                        </h2>
                        <span className="text-[13px] text-[#a9a6a1]">
                            {t("campaign.ofTotal", { done: quests.filter(isDone).length, total: quests.length })}
                        </span>
                    </div>
                )}
                <ul className="space-y-2">
                    {visible.map((quest) => (
                        <QuestItem
                            key={quest.id}
                            quest={quest}
                            waypointName={quest.waypointId ? waypointNames.get(quest.waypointId) : undefined}
                            done={isDone(quest)}
                            skipped={skipped[quest.id] === true}
                            note={notes[quest.id] ?? ""}
                            onToggle={() => toggle(quest.id)}
                            onToggleSkip={() => toggleSkip(quest.id)}
                            onNoteChange={(note) => setNote(quest.id, note)}
                        />
                    ))}
                </ul>
            </section>
        );
    };

    return (
        <div className="space-y-4">
            <div className="flex gap-1.5 overflow-x-auto" role="group" aria-label={t("campaign.actsLabel")}>
                {acts.map((item) => (
                    <button
                        key={item.id}
                        type="button"
                        aria-pressed={item.id === act.id}
                        onClick={() => handleSelectAct(item.id)}
                        className={`h-10 min-w-14 shrink-0 rounded-lg px-3 text-sm ${item.id === act.id ? "bg-[#e3b05b] font-bold text-[#1a1407]" : "bg-[#212125] text-[#a9a6a1]"}`}
                    >
                        {localize(item.name, locale)}
                    </button>
                ))}
            </div>

            <div className="space-y-1.5">
                <div className="flex items-baseline justify-between">
                    <h1 className="text-xl font-bold">{localize(act.name, locale)}</h1>
                    <span className="text-sm text-[#a9a6a1]">
                        {t("home.questsDone", { done: stats.done, total: stats.total })}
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
            </div>

            <div className="flex items-center justify-between gap-2">
                <label className="flex min-h-11 items-center gap-2.5 text-[15px]">
                    <input
                        type="checkbox"
                        role="switch"
                        checked={hideCompleted}
                        onChange={(event) => setHideCompleted(event.target.checked)}
                        className="size-5 accent-[#e3b05b]"
                    />
                    {t("campaign.hideCompleted")}
                </label>
                {confirming ? (
                    <span className="flex gap-2 text-sm">
                        <button type="button" onClick={handleConfirmReset} className="min-h-11 rounded-md bg-red-900 px-3">
                            {t("common.confirmReset")}
                        </button>
                        <button
                            type="button"
                            onClick={() => setConfirming(false)}
                            className="min-h-11 rounded-md bg-[#2a2a2f] px-3"
                        >
                            {t("common.cancel")}
                        </button>
                    </span>
                ) : (
                    <button
                        type="button"
                        onClick={() => setConfirming(true)}
                        disabled={stats.done === 0}
                        className="min-h-11 rounded-md px-3 text-sm text-[#a9a6a1] disabled:opacity-40"
                    >
                        {t("common.reset")}
                    </button>
                )}
            </div>

            {hiddenCount > 0 && (
                <button
                    type="button"
                    onClick={() => setHideCompleted(false)}
                    className="flex min-h-11 items-center gap-2 text-sm text-[#a9a6a1]"
                >
                    <span className="font-bold text-[#8dbf9b]">✓</span>
                    {t("campaign.hiddenCompleted", { n: hiddenCount })} · {t("campaign.show")}
                </button>
            )}

            {act.quests.length === 0 && <p className="text-sm text-zinc-500">{t("campaign.noQuests")}</p>}
            {act.quests.length > 0 && hideCompleted && stats.done === stats.total && (
                <p className="text-sm text-[#a9a6a1]">{t("campaign.allDone")}</p>
            )}

            {permanent.length > 0 ? (
                <>
                    {renderGroup(t("campaign.permanent"), permanent, true)}
                    {renderGroup(t("campaign.other"), other, false)}
                </>
            ) : (
                renderGroup(undefined, other, false)
            )}

            {sources.length > 0 && (
                <p className="text-xs text-zinc-500">
                    {t("campaign.dataFrom")}{" "}
                    {sources.map((source, index) => (
                        <span key={source.url}>
                            {index > 0 && ", "}
                            <a href={source.url} className="underline" target="_blank" rel="noreferrer">
                                {source.name}
                            </a>{" "}
                            (
                            <a href={source.licenseUrl} className="underline" target="_blank" rel="noreferrer">
                                {source.license}
                            </a>
                            ). {t("campaign.unverifiedNote")}
                        </span>
                    ))}
                </p>
            )}
        </div>
    );
};
