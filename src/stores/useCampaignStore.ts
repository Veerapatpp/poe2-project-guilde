import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { resetQuests, toggleQuest, type Progress, type Skipped } from "../lib/progress";

type CampaignState = {
    progress: Progress;
    /** Quests put aside with "skip for now" */
    skipped: Skipped;
    /** The person's own note per quest id */
    notes: Record<string, string>;
    hideCompleted: boolean;
    toggle: (questId: string) => void;
    toggleSkip: (questId: string) => void;
    setNote: (questId: string, note: string) => void;
    reset: (questIds: readonly string[]) => void;
    setHideCompleted: (hideCompleted: boolean) => void;
};

// Versioned key: bump the suffix (and add `migrate`) when the stored shape changes.
// `skipped` and `notes` were added later; persist fills missing keys from the defaults below, so version 1 still loads.
export const useCampaignStore = create<CampaignState>()(
    persist(
        (set) => ({
            progress: {},
            skipped: {},
            notes: {},
            hideCompleted: true,
            toggle: (questId) =>
                set((state) => ({
                    progress: toggleQuest(state.progress, questId),
                    // Finishing a quest ends its "skipped" state.
                    skipped: Object.fromEntries(Object.entries(state.skipped).filter(([id]) => id !== questId)),
                })),
            toggleSkip: (questId) => set((state) => ({ skipped: toggleQuest(state.skipped, questId) })),
            setNote: (questId, note) =>
                set((state) => {
                    const notes = { ...state.notes };
                    if (note === "") delete notes[questId];
                    else notes[questId] = note;
                    return { notes };
                }),
            reset: (questIds) =>
                set((state) => ({
                    progress: resetQuests(state.progress, questIds),
                    skipped: resetQuests(state.skipped, questIds),
                })),
            setHideCompleted: (hideCompleted) => set({ hideCompleted }),
        }),
        {
            name: "poe2c:v1:campaign",
            version: 1,
            storage: createJSONStorage(() => localStorage),
            // Persist data only, not the action functions.
            partialize: (state) => ({
                progress: state.progress,
                skipped: state.skipped,
                notes: state.notes,
                hideCompleted: state.hideCompleted,
            }),
        },
    ),
);
