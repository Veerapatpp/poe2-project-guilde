import { useT } from "../lib/useT";
import { usePwaStore } from "../stores/usePwaStore";

/** Shown when a new version of the app has been downloaded and is waiting. */
export const UpdatePrompt = () => {
    const t = useT();
    const applyUpdate = usePwaStore((state) => state.applyUpdate);

    if (applyUpdate === undefined) return null;

    return (
        <div
            role="status"
            className="fixed inset-x-4 bottom-24 mx-auto flex max-w-md items-center justify-between gap-3 rounded-lg bg-amber-500 p-3 text-sm text-zinc-950"
        >
            <span>{t("pwa.updateAvailable")}</span>
            <button type="button" onClick={applyUpdate} className="min-h-11 rounded-md bg-zinc-950 px-4 text-white">
                {t("pwa.refresh")}
            </button>
        </div>
    );
};
