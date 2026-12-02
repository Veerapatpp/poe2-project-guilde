import { useParams } from "react-router";
import { en, type MessageKey } from "../i18n/en";
import { ja } from "../i18n/ja";
import { th } from "../i18n/th";
import type { Locale } from "../types/PoeTypes";
import { format, isLocale } from "./i18n";

const messages: Record<Locale, Record<MessageKey, string>> = { en, th, ja };

/** Language from the URL (`/:lang/...`). Falls back to English outside a language route. */
export const useLocale = (): Locale => {
    const { lang } = useParams();
    return isLocale(lang) ? lang : "en";
};

export const useT = () => {
    const locale = useLocale();
    return (key: MessageKey, values?: Record<string, string | number>) => format(messages[locale][key], values);
};
