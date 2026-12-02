import { useState } from "react";
import { localize } from "../lib/localize";
import { getActProgress, type Progress } from "../lib/progress";
import { useLocale, useT } from "../lib/useT";
import type { Act } from "../types/PoeTypes";
import { ProgressBar } from "./ProgressBar";
import { QuestItem } from "./QuestItem";

type Props = {
    act: Act;
    progress: Progress;
    hideCompleted: boolean;
    onToggle: (questId: string) => void;
    onReset: (questIds: readonly string[]) => void;
};

export const ActSection = ({ act, progress, hideCompleted, onToggle, onReset }: Props) => {
    const t = useT();
    const locale = useLocale();
    // Two-step inline confirm instead of window.confirm, which blocks the page.
    const [confirming, setConfirming] = useState(false);

    const stats = getActProgress(act, progress);
    const waypointNames = new Map(act.waypoints.map((waypoint) => [waypoint.id, localize(waypoint.name, locale)]));
    const quests = hideCompleted ? act.quests.filter((quest) => progress[quest.id] !== true) : act.quests;

    const handleConfirmReset = () => {
        onReset(act.quests.map((quest) => quest.id));
        setConfirming(false);
    };

    return (
        <section className="space-y-3">
            <div className="flex items-center justify-between gap-2">
                <h2 className="text-lg font-semibold">{localize(act.name, locale)}</h2>
                {confirming ? (
                    <span className="flex gap-2 text-sm">
                        <button type="button" onClick={handleConfirmReset} className="min-h-11 rounded-md bg-red-900 px-3">
                            {t("common.confirmReset")}
                        </button>
                        <button
                            type="button"
                            onClick={() => setConfirming(false)}
                            className="min-h-11 rounded-md bg-zinc-800 px-3"
                        >
                            {t("common.cancel")}
                        </button>
                    </span>
                ) : (
                    <button
                        type="button"
                        onClick={() => setConfirming(true)}
                        disabled={stats.done === 0}
                        className="min-h-11 rounded-md px-3 text-sm text-zinc-400 hover:text-white disabled:opacity-40"
                    >
                        {t("common.reset")}
                    </button>
                )}
            </div>

            <ProgressBar progress={stats} label={t("campaign.progress")} />

            {quests.length === 0 ? (
                <p className="text-sm text-zinc-500">
                    {act.quests.length === 0 ? t("campaign.noQuests") : t("campaign.allDone")}
                </p>
            ) : (
                <ul className="space-y-2">
                    {quests.map((quest) => (
                        <QuestItem
                            key={quest.id}
                            quest={quest}
                            waypointName={quest.waypointId ? waypointNames.get(quest.waypointId) : undefined}
                            done={progress[quest.id] === true}
                            onToggle={() => onToggle(quest.id)}
                        />
                    ))}
                </ul>
            )}
        </section>
    );
};
