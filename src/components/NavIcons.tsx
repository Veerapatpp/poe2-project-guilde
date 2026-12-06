import type { ReactNode } from "react";

export type NavIconName = "home" | "campaign" | "builds" | "tools";

const PATHS: Record<NavIconName, ReactNode> = {
    home: (
        <>
            <path d="M3 11l9-8 9 8" />
            <path d="M5 10v10h14V10" />
        </>
    ),
    campaign: (
        <>
            <path d="M9 11l3 3 8-8" />
            <path d="M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h9" />
        </>
    ),
    builds: (
        <>
            <path d="M4 5h16v14H4z" />
            <path d="M8 9h8M8 13h5" />
        </>
    ),
    tools: <path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z" />,
};

export const NavIcon = ({ name }: { name: NavIconName }) => (
    <svg
        width="22"
        height="22"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
    >
        {PATHS[name]}
    </svg>
);
