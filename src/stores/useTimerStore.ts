import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { addRun, removeRun, type Run } from "../lib/runs";
import {
    getElapsed,
    initialTimerState,
    pauseTimer,
    resetTimer,
    splitTimer,
    startTimer,
    undoSplit,
    type TimerState,
} from "../lib/timer";

type TimerStore = TimerState & {
    runs: Run[];
    start: () => void;
    pause: () => void;
    split: () => void;
    undoSplit: () => void;
    reset: () => void;
    /** Saves the current run to the history and resets the timer. */
    finish: () => void;
    deleteRun: (id: string) => void;
};

// Versioned key: bump the suffix (and add `migrate`) when the stored shape changes.
export const useTimerStore = create<TimerStore>()(
    persist(
        (set) => ({
            ...initialTimerState,
            runs: [],
            start: () => set((state) => startTimer(state, Date.now())),
            pause: () => set((state) => pauseTimer(state, Date.now())),
            split: () => set((state) => splitTimer(state, Date.now())),
            undoSplit: () => set((state) => undoSplit(state)),
            reset: () => set(resetTimer()),
            finish: () =>
                set((state) => {
                    const now = Date.now();
                    const totalMs = getElapsed(state, now);
                    if (state.status === "idle" || totalMs === 0) return state;
                    const run: Run = { id: crypto.randomUUID(), finishedAt: now, totalMs, splits: state.splits };
                    return { ...resetTimer(), runs: addRun(state.runs, run) };
                }),
            deleteRun: (id) => set((state) => ({ runs: removeRun(state.runs, id) })),
        }),
        {
            name: "poe2c:v1:timer",
            version: 2,
            storage: createJSONStorage(() => localStorage),
            // v1 had no run history.
            migrate: (persisted, version) =>
                version < 2 ? { ...(persisted as object), runs: [] } : (persisted as TimerStore),
            // Persist data only, not the action functions.
            partialize: (state) => ({
                status: state.status,
                startedAt: state.startedAt,
                elapsedMs: state.elapsedMs,
                splits: state.splits,
                runs: state.runs,
            }),
        },
    ),
);
