import { LOCALES, type Locale } from "../types/PoeTypes";

export const isLocale = (value: string | undefined | null): value is Locale =>
    LOCALES.some((locale) => locale === value);

/**
 * Picks the starting language: the one the user chose last time, otherwise the
 * first browser language we support ("th-TH" -> "th"), otherwise English.
 */
export const detectLocale = (saved: Locale | undefined, browserLanguages: readonly string[]): Locale => {
    if (saved !== undefined) return saved;
    for (const language of browserLanguages) {
        const base = language.toLowerCase().split("-")[0];
        if (isLocale(base)) return base;
    }
    return "en";
};

/** Replaces `{name}` placeholders. Unknown placeholders are left as they are. */
export const format = (template: string, values?: Record<string, string | number>) =>
    template.replace(/\{(\w+)\}/g, (match, name: string) => (values && name in values ? String(values[name]) : match));

/** Swaps the language segment of a path: "/en/campaign" -> "/th/campaign". */
export const switchLocalePath = (pathname: string, locale: Locale) => pathname.replace(/^\/[^/]+/, `/${locale}`);
