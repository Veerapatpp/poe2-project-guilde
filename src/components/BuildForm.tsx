import { useState } from "react";
import { isBuildValid } from "../lib/builds";
import { useT } from "../lib/useT";
import { BUILD_LIMITS, type SharedBuild } from "../types/BuildTypes";

type Props = {
    initial: SharedBuild;
    submitLabel: string;
    onSubmit: (draft: SharedBuild) => void;
    onCancel: () => void;
};

const inputClass = "min-h-11 w-full rounded-md bg-zinc-800 px-3 text-base";

export const BuildForm = ({ initial, submitLabel, onSubmit, onCancel }: Props) => {
    const t = useT();
    const [draft, setDraft] = useState(initial);

    const setField = (field: keyof SharedBuild, value: string) => setDraft((current) => ({ ...current, [field]: value }));

    return (
        <form
            className="space-y-3 rounded-lg border border-zinc-800 p-3"
            onSubmit={(event) => {
                event.preventDefault();
                if (isBuildValid(draft)) onSubmit(draft);
            }}
        >
            <label className="block space-y-1 text-sm text-zinc-300">
                <span>{t("builds.name")}</span>
                <input
                    value={draft.name}
                    onChange={(event) => setField("name", event.target.value)}
                    maxLength={BUILD_LIMITS.name}
                    required
                    className={inputClass}
                />
            </label>
            <div className="grid grid-cols-2 gap-2">
                <label className="block space-y-1 text-sm text-zinc-300">
                    <span>{t("builds.class")}</span>
                    <input
                        value={draft.className}
                        onChange={(event) => setField("className", event.target.value)}
                        maxLength={BUILD_LIMITS.className}
                        className={inputClass}
                    />
                </label>
                <label className="block space-y-1 text-sm text-zinc-300">
                    <span>{t("builds.mainSkill")}</span>
                    <input
                        value={draft.mainSkill}
                        onChange={(event) => setField("mainSkill", event.target.value)}
                        maxLength={BUILD_LIMITS.mainSkill}
                        className={inputClass}
                    />
                </label>
            </div>
            <label className="block space-y-1 text-sm text-zinc-300">
                <span>
                    {t("builds.notes")} ({draft.notes.length}/{BUILD_LIMITS.notes})
                </span>
                <textarea
                    value={draft.notes}
                    onChange={(event) => setField("notes", event.target.value)}
                    maxLength={BUILD_LIMITS.notes}
                    rows={5}
                    className="w-full rounded-md bg-zinc-800 p-3 text-base"
                />
            </label>
            <div className="flex gap-2">
                <button
                    type="submit"
                    disabled={!isBuildValid(draft)}
                    className="min-h-11 rounded-md bg-amber-500 px-4 text-sm text-zinc-950 disabled:opacity-40"
                >
                    {submitLabel}
                </button>
                <button type="button" onClick={onCancel} className="min-h-11 rounded-md bg-zinc-800 px-4 text-sm">
                    {t("common.cancel")}
                </button>
            </div>
        </form>
    );
};
