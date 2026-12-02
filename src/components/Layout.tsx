import { useEffect } from "react";
import { Navigate, NavLink, Outlet, useLocation, useParams } from "react-router";
import { detectLocale, isLocale, switchLocalePath } from "../lib/i18n";
import { useLocale, useT } from "../lib/useT";
import { useLocaleStore } from "../stores/useLocaleStore";
import { LOCALES, type Locale } from "../types/PoeTypes";
import { UpdatePrompt } from "./UpdatePrompt";

const LOCALE_NAMES: Record<Locale, string> = { en: "EN", th: "ไทย", ja: "日本語" };

/** Sends "/" and old links without a language ("/campaign") to "/<language>/campaign". */
export const LocaleRedirect = () => {
    const { pathname, search, hash } = useLocation();
    const saved = useLocaleStore((state) => state.locale);
    const locale = detectLocale(saved, navigator.languages);
    return <Navigate to={`/${locale}${pathname === "/" ? "" : pathname}${search}${hash}`} replace />;
};

const LocalizedLayout = () => {
    const t = useT();
    const locale = useLocale();
    const { pathname, search } = useLocation();
    const setLocale = useLocaleStore((state) => state.setLocale);

    useEffect(() => {
        document.documentElement.lang = locale;
    }, [locale]);

    const links = [
        { to: `/${locale}`, label: t("nav.home"), end: true },
        { to: `/${locale}/campaign`, label: t("nav.campaign"), end: false },
        { to: `/${locale}/builds`, label: t("nav.builds"), end: false },
        { to: `/${locale}/tools`, label: t("nav.tools"), end: false },
    ];

    return (
        <div className="mx-auto flex min-h-screen max-w-2xl flex-col p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <nav className="flex gap-1 text-sm">
                    {links.map((link) => (
                        <NavLink
                            key={link.to}
                            to={link.to}
                            end={link.end}
                            className={({ isActive }) =>
                                `flex min-h-11 items-center rounded-md px-3 ${isActive ? "bg-zinc-800 text-white" : "text-zinc-400 hover:text-white"}`
                            }
                        >
                            {link.label}
                        </NavLink>
                    ))}
                </nav>
                <div className="flex gap-1 text-xs" aria-label={t("common.language")}>
                    {LOCALES.map((item) => (
                        <NavLink
                            key={item}
                            to={`${switchLocalePath(pathname, item)}${search}`}
                            onClick={() => setLocale(item)}
                            className={`flex min-h-11 items-center rounded-md px-2 ${item === locale ? "bg-zinc-800 text-white" : "text-zinc-500 hover:text-white"}`}
                            aria-current={item === locale ? "true" : undefined}
                        >
                            {LOCALE_NAMES[item]}
                        </NavLink>
                    ))}
                </div>
            </div>

            <main className="mt-4 flex-1">
                <Outlet />
            </main>

            <footer className="mt-8 text-xs text-zinc-500">{t("footer.disclaimer")}</footer>
            <UpdatePrompt />
        </div>
    );
};

export const Layout = () => {
    const { lang } = useParams();
    return isLocale(lang) ? <LocalizedLayout /> : <LocaleRedirect />;
};
