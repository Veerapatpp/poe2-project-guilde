import { BUILD_LIMITS, type Build, type SharedBuild } from "../types/BuildTypes";

/** Trims every field and cuts it to its limit. */
export const normalizeBuild = (draft: SharedBuild): SharedBuild => ({
    name: draft.name.trim().slice(0, BUILD_LIMITS.name),
    className: draft.className.trim().slice(0, BUILD_LIMITS.className),
    mainSkill: draft.mainSkill.trim().slice(0, BUILD_LIMITS.mainSkill),
    notes: draft.notes.trim().slice(0, BUILD_LIMITS.notes),
});

export const isBuildValid = (draft: SharedBuild) => normalizeBuild(draft).name !== "";

export const createBuild = (draft: SharedBuild, id: string, now: number): Build => ({
    ...normalizeBuild(draft),
    id,
    updatedAt: now,
});

export const copyBuild = (build: Build, id: string, now: number, suffix: string): Build =>
    createBuild({ ...build, name: `${build.name} ${suffix}` }, id, now);

export const updateBuild = (builds: readonly Build[], id: string, draft: SharedBuild, now: number): Build[] =>
    builds.map((build) => (build.id === id ? { ...build, ...normalizeBuild(draft), updatedAt: now } : build));

export const removeBuild = (builds: readonly Build[], id: string): Build[] => builds.filter((build) => build.id !== id);

// --- Share link ---

const CODE_VERSION = "1";

const toBase64Url = (text: string) => {
    const bytes = new TextEncoder().encode(text);
    let binary = "";
    for (const byte of bytes) binary += String.fromCharCode(byte);
    return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};

const fromBase64Url = (code: string) => {
    const binary = atob(code.replace(/-/g, "+").replace(/_/g, "/"));
    return new TextDecoder("utf-8", { fatal: true }).decode(Uint8Array.from(binary, (char) => char.charCodeAt(0)));
};

/** "1.<base64url of a JSON array>". The array keeps the link short. */
export const encodeBuild = (build: SharedBuild) => {
    const { name, className, mainSkill, notes } = normalizeBuild(build);
    return `${CODE_VERSION}.${toBase64Url(JSON.stringify([name, className, mainSkill, notes]))}`;
};

/** Returns undefined for anything that is not a valid code. Never throws: the code comes from a URL. */
export const decodeBuild = (code: string | null | undefined): SharedBuild | undefined => {
    if (!code) return undefined;
    const [version, payload, ...rest] = code.split(".");
    if (version !== CODE_VERSION || payload === undefined || rest.length > 0) return undefined;
    try {
        const data: unknown = JSON.parse(fromBase64Url(payload));
        if (!Array.isArray(data) || data.length !== 4 || !data.every((item) => typeof item === "string")) {
            return undefined;
        }
        const [name, className, mainSkill, notes] = data as string[];
        const build = { name, className, mainSkill, notes };
        const normalized = normalizeBuild(build);
        // Reject instead of silently cutting: a changed link should not look like the original.
        const unchanged = (Object.keys(build) as (keyof SharedBuild)[]).every((key) => build[key] === normalized[key]);
        return unchanged && normalized.name !== "" ? normalized : undefined;
    } catch {
        return undefined;
    }
};

export const getShareUrl = (origin: string, locale: string, build: SharedBuild) =>
    `${origin}/${locale}/builds?import=${encodeBuild(build)}`;
