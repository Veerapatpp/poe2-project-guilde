export type Run = {
    id: string;
    /** Date.now() when the run was finished */
    finishedAt: number;
    totalMs: number;
    /** Total elapsed time at each split, in order */
    splits: number[];
};

export const MAX_RUNS = 50;

/** Newest first, capped so localStorage does not grow without limit. */
export const addRun = (runs: readonly Run[], run: Run): Run[] => [run, ...runs].slice(0, MAX_RUNS);

export const removeRun = (runs: readonly Run[], id: string): Run[] => runs.filter((run) => run.id !== id);

/** The run with the lowest total time, or undefined when there are no runs. */
export const getBestRun = (runs: readonly Run[]): Run | undefined =>
    runs.reduce<Run | undefined>((best, run) => (best === undefined || run.totalMs < best.totalMs ? run : best), undefined);

/**
 * Time difference against the best run at the same split index
 * (negative = faster). Undefined when the best run has no such split.
 */
export const getSplitDelta = (splits: readonly number[], best: Run | undefined, index: number) =>
    best !== undefined && index < splits.length && index < best.splits.length
        ? splits[index] - best.splits[index]
        : undefined;

export const formatDelta = (deltaMs: number) => {
    const seconds = Math.round(Math.abs(deltaMs) / 1000);
    const minutes = Math.floor(seconds / 60);
    const text = minutes > 0 ? `${minutes}:${String(seconds % 60).padStart(2, "0")}` : `${seconds}s`;
    return `${deltaMs < 0 ? "-" : "+"}${text}`;
};
