import { useEffect } from "react";
import { acts } from "../data";
import { localize } from "../lib/localize";
import { formatDelta, getBestRun, getSplitDelta } from "../lib/runs";
import { formatTime, getElapsed, getSegments } from "../lib/timer";
import { useLocale, useT } from "../lib/useT";
import { useNow } from "../lib/useNow";
import { useTimerStore } from "../stores/useTimerStore";

const buttonClass = "min-h-11 rounded-md bg-zinc-800 px-4 text-sm hover:bg-zinc-700 disabled:opacity-40";

// Space on a button or a field must keep its normal meaning.
const isInteractive = (target: EventTarget | null) =>
    target instanceof HTMLElement && target.closest("button, a, input, textarea, select, [contenteditable]") !== null;

export const Timer = () => {
    const t = useT();
    const locale = useLocale();
    const status = useTimerStore((state) => state.status);
    const startedAt = useTimerStore((state) => state.startedAt);
    const elapsedMs = useTimerStore((state) => state.elapsedMs);
    const splits = useTimerStore((state) => state.splits);
    const runs = useTimerStore((state) => state.runs);
    const start = useTimerStore((state) => state.start);
    const pause = useTimerStore((state) => state.pause);
    const split = useTimerStore((state) => state.split);
    const undoSplit = useTimerStore((state) => state.undoSplit);
    const reset = useTimerStore((state) => state.reset);
    const finish = useTimerStore((state) => state.finish);
    const deleteRun = useTimerStore((state) => state.deleteRun);

    const running = status === "running";
    const now = useNow(running);
    const total = getElapsed({ status, startedAt, elapsedMs, splits }, now);
    const segments = getSegments(splits);
    const best = getBestRun(runs);

    // Split n is named after Act n while acts exist, then falls back to "Split n".
    const getSplitLabel = (index: number) =>
        acts[index] ? localize(acts[index].name, locale) : t("timer.splitName", { n: index + 1 });

    useEffect(() => {
        if (!running) return;
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.code !== "Space" || event.repeat || isInteractive(event.target)) return;
            event.preventDefault();
            split();
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [running, split]);

    return (
        <section className="space-y-3">
            <h2 className="text-lg font-semibold">{t("timer.title")}</h2>
            <p role="timer" aria-live="off" className="font-mono text-4xl tabular-nums">
                {formatTime(total)}
            </p>

            <div className="flex flex-wrap gap-2">
                {running ? (
                    <button type="button" onClick={pause} className={buttonClass}>
                        {t("timer.pause")}
                    </button>
                ) : (
                    <button type="button" onClick={start} className={buttonClass}>
                        {status === "paused" ? t("timer.resume") : t("timer.start")}
                    </button>
                )}
                <button type="button" onClick={split} disabled={!running} className={buttonClass}>
                    {t("timer.split")}
                </button>
                <button type="button" onClick={undoSplit} disabled={splits.length === 0} className={buttonClass}>
                    {t("timer.undoSplit")}
                </button>
                <button type="button" onClick={finish} disabled={status === "idle"} className={buttonClass}>
                    {t("timer.finish")}
                </button>
                <button type="button" onClick={reset} disabled={status === "idle"} className={buttonClass}>
                    {t("timer.reset")}
                </button>
            </div>
            {running && <p className="text-xs text-zinc-500">{t("timer.shortcutHint")}</p>}

            {splits.length > 0 && (
                <ol className="space-y-1 text-sm">
                    {splits.map((splitTime, index) => {
                        const delta = getSplitDelta(splits, best, index);
                        return (
                            <li
                                key={index}
                                className="flex justify-between gap-2 rounded border border-zinc-800 px-3 py-2"
                            >
                                <span>{getSplitLabel(index)}</span>
                                <span className="font-mono tabular-nums text-zinc-400">
                                    {formatTime(segments[index])} · {formatTime(splitTime)}
                                    {delta !== undefined && (
                                        <span className={delta <= 0 ? " text-emerald-400" : " text-red-400"}>
                                            {" "}
                                            {formatDelta(delta)}
                                        </span>
                                    )}
                                </span>
                            </li>
                        );
                    })}
                </ol>
            )}

            <div className="space-y-1">
                <h3 className="text-sm font-semibold text-zinc-300">{t("timer.history")}</h3>
                {runs.length === 0 ? (
                    <p className="text-sm text-zinc-500">{t("timer.noRuns")}</p>
                ) : (
                    <ul className="space-y-1 text-sm">
                        {runs.slice(0, 5).map((run) => (
                            <li
                                key={run.id}
                                className="flex items-center justify-between gap-2 rounded border border-zinc-800 px-3 py-1"
                            >
                                <span className="text-zinc-400">
                                    {new Date(run.finishedAt).toLocaleDateString(locale)}
                                    {run.id === best?.id && (
                                        <span className="ml-2 rounded bg-emerald-900/50 px-2 py-0.5 text-xs text-emerald-300">
                                            {t("timer.best")}
                                        </span>
                                    )}
                                </span>
                                <span className="flex items-center gap-2">
                                    <span className="font-mono tabular-nums">{formatTime(run.totalMs)}</span>
                                    <button
                                        type="button"
                                        onClick={() => deleteRun(run.id)}
                                        aria-label={t("common.delete")}
                                        className="min-h-11 min-w-11 text-zinc-500 hover:text-white"
                                    >
                                        ×
                                    </button>
                                </span>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </section>
    );
};
