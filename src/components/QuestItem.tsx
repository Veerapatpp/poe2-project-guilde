import { useState } from "react";
import { localize } from "../lib/localize";
import { useLocale, useT } from "../lib/useT";
import type { Quest } from "../types/PoeTypes";

type Props = {
    quest: Quest;
    waypointName?: string;
    done: boolean;
    skipped: boolean;
    note: string;
    onToggle: () => void;
    onToggleSkip: () => void;
    onNoteChange: (note: string) => void;
};

export const QuestItem = ({ quest, waypointName, done, skipped, note, onToggle, onToggleSkip, onNoteChange }: Props) => {
    const t = useT();
    const locale = useLocale();
    const [open, setOpen] = useState(false);

    const name = localize(quest.name, locale);
    const place = quest.zone ?? quest.notes;
    const hasPassive = quest.rewards.some((reward) => reward.kind === "passive-point");
    const rewardText = quest.rewards.map((reward) => localize(reward.description, locale)).join(" · ");
    // Permanent bonuses get an amber frame, the rest a grey one; done always turns green and shows a check mark.
    const boxClass = done
        ? "border-[#8dbf9b] bg-[#22302a] text-[#8dbf9b]"
        : quest.permanent
          ? "border-[#e3b05b] text-transparent"
          : "border-[#6a6a72] text-transparent";

    return (
        <li className="rounded-xl border border-[#34343a] bg-[#212125] p-3">
            <div className="flex items-start gap-3">
                <button
                    type="button"
                    role="checkbox"
                    aria-checked={done}
                    aria-label={t(done ? "campaign.markNotDoneAria" : "campaign.markDoneAria", { name })}
                    onClick={onToggle}
                    className={`flex size-11 shrink-0 items-center justify-center rounded-[10px] border-2 text-xl font-bold ${boxClass}`}
                >
                    ✓
                </button>
                <button
                    type="button"
                    aria-expanded={open}
                    onClick={() => setOpen(!open)}
                    className="flex min-h-11 min-w-0 flex-1 items-start justify-between gap-2 text-left"
                >
                    <span className="flex min-w-0 flex-col gap-0.5">
                        <span className={`text-[17px] font-semibold ${done ? "text-[#8e8b86] line-through" : ""}`}>
                            {name}
                        </span>
                        {place && <span className="text-sm text-[#a9a6a1]">{localize(place, locale)}</span>}
                        {rewardText && (
                            <span
                                className={`text-sm ${done ? "text-[#8e8b86]" : hasPassive ? "font-semibold text-[#f0c47a]" : "text-[#e8e6e3]"}`}
                            >
                                {rewardText}
                            </span>
                        )}
                        {skipped && !done && (
                            <span className="mt-1 w-fit rounded bg-[#2a2a2f] px-2 py-0.5 text-xs font-semibold text-[#a9a6a1]">
                                {t("campaign.skipped")}
                            </span>
                        )}
                    </span>
                    <svg
                        width="24"
                        height="24"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="#a9a6a1"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                        className={`mt-0.5 shrink-0 ${open ? "rotate-180" : ""}`}
                    >
                        <path d="M6 9l6 6 6-6" />
                    </svg>
                </button>
            </div>

            {open && (
                <div className="mt-3 space-y-3 border-t border-[#34343a] pt-3">
                    {waypointName && (
                        <p className="text-sm text-[#a9a6a1]">
                            {t("campaign.waypoint")}: {waypointName}
                        </p>
                    )}
                    {quest.zone && quest.notes && <p className="text-sm text-[#a9a6a1]">{localize(quest.notes, locale)}</p>}
                    {!quest.verified && (
                        <p className="w-fit rounded bg-amber-900/50 px-2 py-0.5 text-xs text-amber-300">
                            {t("common.unverified")}
                        </p>
                    )}
                    <label className="block space-y-1.5">
                        <span className="text-xs font-semibold tracking-widest text-[#a9a6a1] uppercase">
                            {t("campaign.note")}
                        </span>
                        <textarea
                            value={note}
                            onChange={(event) => onNoteChange(event.target.value)}
                            placeholder={t("campaign.notePlaceholder")}
                            rows={2}
                            className="min-h-11 w-full rounded-lg border border-[#34343a] bg-[#17171a] px-3 py-2.5 text-sm text-[#e8e6e3] placeholder:text-[#8e8b86]"
                        />
                    </label>
                    {!done && (
                        <button
                            type="button"
                            onClick={onToggleSkip}
                            className="min-h-11 rounded-lg bg-[#2a2a2f] px-4 text-sm font-semibold text-[#e8e6e3]"
                        >
                            {t(skipped ? "campaign.unskip" : "campaign.skip")}
                        </button>
                    )}
                </div>
            )}
        </li>
    );
};
