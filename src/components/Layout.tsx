import { useEffect } from "react";
import { Navigate, NavLink, Outlet, useLocation, useParams } from "react-router";
import { detectLocale, isLocale, switchLocalePath } from "../lib/i18n";
import { useLocale, useT } from "../lib/useT";
import { useLocaleStore } from "../stores/useLocaleStore";
import { LOCALES, type Locale } from "../types/PoeTypes";
import { NavIcon, type NavIconName } from "./NavIcons";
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

    const links: { to: string; label: string; end: boolean; icon: NavIconName }[] = [
        { to: `/${locale}`, label: t("nav.home"), end: true, icon: "home" },
        { to: `/${locale}/campaign`, label: t("nav.campaign"), end: false, icon: "campaign" },
        { to: `/${locale}/builds`, label: t("nav.builds"), end: false, icon: "builds" },
        { to: `/${locale}/tools`, label: t("nav.tools"), end: false, icon: "tools" },
    ];

    return (
        <div className="mx-auto flex min-h-dvh max-w-2xl flex-col">
            <header className="flex items-center justify-between gap-2 border-b border-zinc-800 px-4 pb-2 pt-[max(0.5rem,env(safe-area-inset-top))]">
                <span className="font-bold">{t("home.title")}</span>
                <div className="flex gap-1 rounded-lg bg-zinc-900 p-0.5 text-sm" aria-label={t("common.language")}>
                    {LOCALES.map((item) => (
                        <NavLink
                            key={item}
                            to={`${switchLocalePath(pathname, item)}${search}`}
                            onClick={() => setLocale(item)}
                            className={`flex min-h-10 min-w-11 items-center justify-center rounded-md px-2 ${item === locale ? "bg-zinc-700 font-semibold text-white" : "text-zinc-400 hover:text-white"}`}
                            aria-current={item === locale ? "true" : undefined}
                        >
                            {LOCALE_NAMES[item]}
                        </NavLink>
                    ))}
                </div>
            </header>

            {/* Bottom padding keeps the last content and the footer clear of the fixed bottom nav. */}
            <main className="flex-1 p-4 pb-28">
                <Outlet />
                <footer className="mt-8 text-xs text-zinc-500">{t("footer.disclaimer")}</footer>
            </main>

            <nav className="fixed inset-x-0 bottom-0 border-t border-zinc-800 bg-zinc-900/95 pb-[env(safe-area-inset-bottom)] backdrop-blur">
                <div className="mx-auto grid max-w-2xl grid-cols-4">
                    {links.map((link) => (
                        <NavLink
                            key={link.to}
                            to={link.to}
                            end={link.end}
                            className={({ isActive }) =>
                                `flex min-h-15 flex-col items-center justify-center gap-0.5 text-xs ${isActive ? "font-semibold text-amber-400" : "text-zinc-400 hover:text-white"}`
                            }
                        >
                            <NavIcon name={link.icon} />
                            {link.label}
                        </NavLink>
                    ))}
                </div>
            </nav>
            <UpdatePrompt />
        </div>
    );
};

export const Layout = () => {
    const { lang } = useParams();
    return isLocale(lang) ? <LocalizedLayout /> : <LocaleRedirect />;
};
