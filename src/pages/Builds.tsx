import { useState } from "react";
import { useSearchParams } from "react-router";
import { BuildCard } from "../components/BuildCard";
import { BuildForm } from "../components/BuildForm";
import { decodeBuild } from "../lib/builds";
import { useT } from "../lib/useT";
import { useBuildStore } from "../stores/useBuildStore";
import type { SharedBuild } from "../types/BuildTypes";

const emptyDraft: SharedBuild = { name: "", className: "", mainSkill: "", notes: "" };

export const Builds = () => {
    const t = useT();
    const builds = useBuildStore((state) => state.builds);
    const addBuild = useBuildStore((state) => state.addBuild);
    const editBuild = useBuildStore((state) => state.editBuild);
    const deleteBuild = useBuildStore((state) => state.deleteBuild);
    const duplicateBuild = useBuildStore((state) => state.duplicateBuild);

    const [searchParams, setSearchParams] = useSearchParams();
    // "new" = creating, a build id = editing that build, undefined = just the list
    const [editing, setEditing] = useState<string>();

    const importCode = searchParams.get("import");
    const imported = decodeBuild(importCode);

    const clearImport = () => setSearchParams({}, { replace: true });

    const editingBuild = builds.find((build) => build.id === editing);

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
                <h1 className="text-xl font-bold">{t("builds.title")}</h1>
                {editing === undefined && (
                    <button
                        type="button"
                        onClick={() => setEditing("new")}
                        className="min-h-11 rounded-md bg-zinc-800 px-4 text-sm hover:bg-zinc-700"
                    >
                        {t("builds.new")}
                    </button>
                )}
            </div>

            {importCode !== null && imported === undefined && (
                <div role="alert" className="flex items-center justify-between gap-2 rounded-lg bg-red-950 p-3 text-sm">
                    <span>{t("builds.importInvalid")}</span>
                    <button type="button" onClick={clearImport} className="min-h-11 rounded-md bg-zinc-800 px-3">
                        {t("common.dismiss")}
                    </button>
                </div>
            )}

            {imported !== undefined && (
                <div className="space-y-2 rounded-lg border border-amber-500 p-3">
                    <p className="text-sm text-amber-300">{t("builds.importTitle")}</p>
                    <h3 className="font-semibold">{imported.name}</h3>
                    <p className="text-sm text-zinc-400">
                        {[imported.className, imported.mainSkill].filter((part) => part !== "").join(" · ")}
                    </p>
                    {imported.notes !== "" && (
                        <p className="whitespace-pre-wrap text-sm text-zinc-300">{imported.notes}</p>
                    )}
                    <div className="flex gap-2">
                        <button
                            type="button"
                            onClick={() => {
                                addBuild(imported);
                                clearImport();
                            }}
                            className="min-h-11 rounded-md bg-amber-500 px-4 text-sm text-zinc-950"
                        >
                            {t("builds.importSave")}
                        </button>
                        <button type="button" onClick={clearImport} className="min-h-11 rounded-md bg-zinc-800 px-4 text-sm">
                            {t("common.dismiss")}
                        </button>
                    </div>
                </div>
            )}

            {editing === "new" && (
                <BuildForm
                    initial={emptyDraft}
                    submitLabel={t("common.save")}
                    onSubmit={(draft) => {
                        addBuild(draft);
                        setEditing(undefined);
                    }}
                    onCancel={() => setEditing(undefined)}
                />
            )}

            {editingBuild !== undefined && (
                <BuildForm
                    key={editingBuild.id}
                    initial={editingBuild}
                    submitLabel={t("builds.saveChanges")}
                    onSubmit={(draft) => {
                        editBuild(editingBuild.id, draft);
                        setEditing(undefined);
                    }}
                    onCancel={() => setEditing(undefined)}
                />
            )}

            {builds.length === 0 ? (
                <p className="text-sm text-zinc-500">{t("builds.empty")}</p>
            ) : (
                <ul className="space-y-3">
                    {builds.map((build) => (
                        <BuildCard
                            key={build.id}
                            build={build}
                            onEdit={() => setEditing(build.id)}
                            onDuplicate={() => duplicateBuild(build.id, t("builds.copySuffix"))}
                            onDelete={() => deleteBuild(build.id)}
                        />
                    ))}
                </ul>
            )}
        </div>
    );
};
