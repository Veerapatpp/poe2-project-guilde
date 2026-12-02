import { useState } from "react";
import { getShareUrl } from "../lib/builds";
import { useLocale, useT } from "../lib/useT";
import type { Build } from "../types/BuildTypes";

type Props = {
    build: Build;
    onEdit: () => void;
    onDuplicate: () => void;
    onDelete: () => void;
};

const buttonClass = "min-h-11 rounded-md bg-zinc-800 px-3 text-sm hover:bg-zinc-700";

export const BuildCard = ({ build, onEdit, onDuplicate, onDelete }: Props) => {
    const t = useT();
    const locale = useLocale();
    const [confirming, setConfirming] = useState(false);
    const [shareUrl, setShareUrl] = useState<string>();
    const [copied, setCopied] = useState(false);

    const handleShare = async () => {
        const url = getShareUrl(window.location.origin, locale, build);
        setShareUrl(url);
        try {
            await navigator.clipboard.writeText(url);
            setCopied(true);
        } catch {
            // No clipboard permission: the link stays visible below so it can be copied by hand.
            setCopied(false);
        }
    };

    return (
        <li className="space-y-2 rounded-lg border border-zinc-800 p-3">
            <div>
                <h3 className="font-semibold">{build.name}</h3>
                <p className="text-sm text-zinc-400">
                    {[build.className, build.mainSkill].filter((part) => part !== "").join(" · ")}
                </p>
            </div>
            {build.notes !== "" && <p className="whitespace-pre-wrap text-sm text-zinc-300">{build.notes}</p>}
            <p className="text-xs text-zinc-500">
                {t("builds.updated", { date: new Date(build.updatedAt).toLocaleDateString(locale) })}
            </p>

            <div className="flex flex-wrap gap-2">
                <button type="button" onClick={onEdit} className={buttonClass}>
                    {t("common.edit")}
                </button>
                <button type="button" onClick={onDuplicate} className={buttonClass}>
                    {t("common.duplicate")}
                </button>
                <button type="button" onClick={handleShare} className={buttonClass}>
                    {t("common.share")}
                </button>
                {confirming ? (
                    <>
                        <button
                            type="button"
                            onClick={onDelete}
                            className="min-h-11 rounded-md bg-red-900 px-3 text-sm"
                        >
                            {t("common.confirmDelete")}
                        </button>
                        <button type="button" onClick={() => setConfirming(false)} className={buttonClass}>
                            {t("common.cancel")}
                        </button>
                    </>
                ) : (
                    <button
                        type="button"
                        onClick={() => setConfirming(true)}
                        className="min-h-11 rounded-md px-3 text-sm text-zinc-400 hover:text-white"
                    >
                        {t("common.delete")}
                    </button>
                )}
            </div>

            {shareUrl !== undefined && (
                <div className="space-y-1">
                    <input
                        readOnly
                        value={shareUrl}
                        onFocus={(event) => event.target.select()}
                        aria-label={t("common.share")}
                        className="min-h-11 w-full rounded-md bg-zinc-900 px-3 text-xs"
                    />
                    <p className="text-xs text-zinc-500">{copied ? t("builds.linkCopied") : t("builds.copyManually")}</p>
                </div>
            )}
        </li>
    );
};
