import type { Act, Quest } from "../types/PoeTypes";

/** Completed quest ids. Missing key = not completed. */
export type Progress = Record<string, true>;

export type ActProgress = {
    done: number;
    total: number;
    percent: number;
};

export const getActProgress = (act: Act, progress: Progress): ActProgress => {
    const total = act.quests.length;
    const done = act.quests.filter((quest) => progress[quest.id] === true).length;
    return { done, total, percent: total === 0 ? 0 : Math.round((done / total) * 100) };
};

export const toggleQuest = (progress: Progress, questId: string): Progress => {
    const next = { ...progress };
    if (next[questId]) delete next[questId];
    else next[questId] = true;
    return next;
};

export const resetQuests = (progress: Progress, questIds: readonly string[]): Progress => {
    const next = { ...progress };
    for (const id of questIds) delete next[id];
    return next;
};

/** Quest ids the person chose to skip for now. They stay in the list but are not suggested as "next". */
export type Skipped = Record<string, true>;

/** First quest not yet completed, walking acts and quests in data order. Skipped quests only come back once nothing else is left. */
export const getNextQuest = (
    acts: readonly Act[],
    progress: Progress,
    skipped: Skipped = {},
): { act: Act; quest: Quest } | undefined => {
    const open = acts.flatMap((act) =>
        act.quests.filter((quest) => progress[quest.id] !== true).map((quest) => ({ act, quest })),
    );
    return open.find((item) => skipped[item.quest.id] !== true) ?? open[0];
};
