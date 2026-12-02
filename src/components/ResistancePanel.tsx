import { useState } from "react";
import resistanceJson from "../data/resistance.json";
import { getRequiredTotal, getStageSummary, parseRes } from "../lib/resistance";
import { localize } from "../lib/localize";
import { useLocale, useT } from "../lib/useT";
import { useResistanceStore } from "../stores/useResistanceStore";
import { ELEMENTS, type Element, type ResistanceConfig } from "../types/ResistanceTypes";

const config = resistanceJson as ResistanceConfig;

const inputClass = "min-h-11 w-full rounded-md bg-zinc-800 px-3 text-base";

export const ResistancePanel = () => {
    const t = useT();
    const locale = useLocale();
    const characters = useResistanceStore((state) => state.characters);
    const selectedId = useResistanceStore((state) => state.selectedId);
    const target = useResistanceStore((state) => state.target);
    const addCharacter = useResistanceStore((state) => state.addCharacter);
    const renameCharacter = useResistanceStore((state) => state.renameCharacter);
    const removeCharacter = useResistanceStore((state) => state.removeCharacter);
    const selectCharacter = useResistanceStore((state) => state.selectCharacter);
    const setRes = useResistanceStore((state) => state.setRes);
    const setTarget = useResistanceStore((state) => state.setTarget);

    const [newName, setNewName] = useState("");
    const [confirmingDelete, setConfirmingDelete] = useState(false);

    const character = characters.find((item) => item.id === selectedId) ?? characters[0];

    const handleAdd = () => {
        const name = newName.trim();
        if (name === "") return;
        addCharacter(name.slice(0, 40));
        setNewName("");
    };

    return (
        <section className="space-y-3">
            <h2 className="text-lg font-semibold">{t("res.title")}</h2>
            <p className="text-sm text-zinc-400">{t("res.intro")}</p>
            {!config.verified && (
                <p className="rounded bg-amber-900/40 p-2 text-xs text-amber-200">
                    <span className="mr-2 rounded bg-amber-900/60 px-2 py-0.5">{t("common.unverified")}</span>
                    {localize(config.note, locale)}
                </p>
            )}

            <div className="flex gap-2">
                <input
                    value={newName}
                    onChange={(event) => setNewName(event.target.value)}
                    onKeyDown={(event) => event.key === "Enter" && handleAdd()}
                    placeholder={t("res.newCharacter")}
                    maxLength={40}
                    className={inputClass}
                />
                <button
                    type="button"
                    onClick={handleAdd}
                    disabled={newName.trim() === ""}
                    className="min-h-11 shrink-0 rounded-md bg-zinc-800 px-4 text-sm hover:bg-zinc-700 disabled:opacity-40"
                >
                    {t("res.add")}
                </button>
            </div>

            {character === undefined ? (
                <p className="text-sm text-zinc-500">{t("res.noCharacters")}</p>
            ) : (
                <div className="space-y-3">
                    <div className="flex flex-wrap gap-1">
                        {characters.map((item) => (
                            <button
                                key={item.id}
                                type="button"
                                onClick={() => {
                                    selectCharacter(item.id);
                                    setConfirmingDelete(false);
                                }}
                                className={`min-h-11 rounded-md px-3 text-sm ${item.id === character.id ? "bg-zinc-700 text-white" : "bg-zinc-900 text-zinc-400"}`}
                            >
                                {item.name}
                            </button>
                        ))}
                    </div>

                    <div className="flex gap-2">
                        <input
                            key={`name-${character.id}`}
                            defaultValue={character.name}
                            onChange={(event) => {
                                const name = event.target.value.trim();
                                if (name !== "") renameCharacter(character.id, name);
                            }}
                            aria-label={t("res.rename")}
                            maxLength={40}
                            className={inputClass}
                        />
                        {confirmingDelete ? (
                            <>
                                <button
                                    type="button"
                                    onClick={() => {
                                        removeCharacter(character.id);
                                        setConfirmingDelete(false);
                                    }}
                                    className="min-h-11 shrink-0 rounded-md bg-red-900 px-3 text-sm"
                                >
                                    {t("common.confirmDelete")}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setConfirmingDelete(false)}
                                    className="min-h-11 shrink-0 rounded-md bg-zinc-800 px-3 text-sm"
                                >
                                    {t("common.cancel")}
                                </button>
                            </>
                        ) : (
                            <button
                                type="button"
                                onClick={() => setConfirmingDelete(true)}
                                className="min-h-11 shrink-0 rounded-md px-3 text-sm text-zinc-400 hover:text-white"
                            >
                                {t("common.delete")}
                            </button>
                        )}
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                        {ELEMENTS.map((element) => (
                            <label key={element} className="space-y-1 text-sm text-zinc-300">
                                <span>{t(`res.${element}`)}</span>
                                <input
                                    key={`${character.id}-${element}`}
                                    type="text"
                                    inputMode="numeric"
                                    defaultValue={character.res[element]}
                                    onChange={(event) => {
                                        const value = parseRes(event.target.value);
                                        if (value !== undefined) setRes(character.id, element, value);
                                    }}
                                    onBlur={(event) => {
                                        event.target.value = String(character.res[element]);
                                    }}
                                    className={inputClass}
                                />
                            </label>
                        ))}
                    </div>

                    <label className="flex items-center gap-3 text-sm text-zinc-300">
                        <span>{t("res.target", { cap: config.cap })}</span>
                        <input
                            type="text"
                            inputMode="numeric"
                            defaultValue={target}
                            onChange={(event) => {
                                const value = parseRes(event.target.value);
                                if (value !== undefined) setTarget(Math.min(config.cap, Math.max(0, value)));
                            }}
                            onBlur={(event) => {
                                event.target.value = String(target);
                            }}
                            className="min-h-11 w-24 rounded-md bg-zinc-800 px-3 text-base"
                        />
                    </label>

                    <div className="overflow-x-auto">
                        <table className="w-full text-center text-sm">
                            <thead>
                                <tr className="text-zinc-400">
                                    <th className="p-2 text-left font-normal">{t("res.stage")}</th>
                                    {ELEMENTS.map((element) => (
                                        <th key={element} className="p-2 font-normal">
                                            {t(`res.${element}`)}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {config.stages.map((stage) => {
                                    const summary = getStageSummary(character, stage, target);
                                    return (
                                        <tr key={stage.id} className="border-t border-zinc-800">
                                            <th scope="row" className="p-2 text-left font-normal">
                                                {localize(stage.label, locale)}
                                                {stage.penalty > 0 && (
                                                    <span className="block text-xs text-zinc-500">
                                                        {t("res.penalty", { n: stage.penalty })}
                                                    </span>
                                                )}
                                            </th>
                                            {ELEMENTS.map((element: Element) => {
                                                const cell = summary[element];
                                                return (
                                                    <td
                                                        key={element}
                                                        className={`p-2 font-mono tabular-nums ${cell.status === "short" ? "text-red-400" : "text-emerald-400"}`}
                                                        title={t("res.cellTitle", {
                                                            effective: cell.effective,
                                                            required: getRequiredTotal(target, stage, element),
                                                        })}
                                                    >
                                                        {cell.delta > 0 ? `+${cell.delta}` : cell.delta}
                                                    </td>
                                                );
                                            })}
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                    <p className="text-xs text-zinc-500">{t("res.legend")}</p>
                </div>
            )}
        </section>
    );
};
