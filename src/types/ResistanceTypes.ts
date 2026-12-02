import type { LocalizedText } from "./PoeTypes";

/** Keep in sync with scripts/validate-data.mjs */
export const ELEMENTS = ["fire", "cold", "lightning", "chaos"] as const;
export type Element = (typeof ELEMENTS)[number];

export type ResistanceStage = {
    id: string;
    label: LocalizedText;
    /** Campaign penalty in percentage points while in this stage (applies to fire, cold, lightning only) */
    penalty: number;
};

export type ResistanceConfig = {
    /** Max resistance a character can reach (default 75) */
    cap: number;
    /** true only when the numbers were confirmed in the actual game */
    verified: boolean;
    /** Where the numbers came from, shown in the UI while verified is false */
    note: LocalizedText;
    stages: ResistanceStage[];
};

export type Character = {
    id: string;
    name: string;
    /** Total resistance from gear and passives, before the campaign penalty */
    res: Record<Element, number>;
};
