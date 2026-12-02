import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { isLocale } from "../lib/i18n";
import type { Locale } from "../types/PoeTypes";

type LocaleState = {
    /** Language the user picked last. Undefined until they pick one. */
    locale: Locale | undefined;
    setLocale: (locale: Locale) => void;
};

export const useLocaleStore = create<LocaleState>()(
    persist(
        (set) => ({
            locale: undefined,
            setLocale: (locale) => set({ locale }),
        }),
        {
            name: "poe2c:v1:locale",
            version: 1,
            storage: createJSONStorage(() => localStorage),
            partialize: (state) => ({ locale: state.locale }),
            // Ignore a stored value that is no longer a supported language.
            merge: (persisted, current) => {
                const stored = (persisted as Partial<LocaleState> | undefined)?.locale;
                return { ...current, locale: isLocale(stored) ? stored : undefined };
            },
        },
    ),
);
