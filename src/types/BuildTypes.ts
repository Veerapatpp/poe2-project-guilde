export const BUILD_LIMITS = {
    name: 60,
    className: 40,
    mainSkill: 60,
    // Notes travel inside the share link, so keep them short enough for a URL.
    notes: 1000,
} as const;

export type SharedBuild = {
    name: string;
    className: string;
    mainSkill: string;
    notes: string;
};

export type Build = SharedBuild & {
    id: string;
    updatedAt: number;
};
