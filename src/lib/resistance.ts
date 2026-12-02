import type { Character, Element, ResistanceStage } from "../types/ResistanceTypes";

export const MIN_RES = -200;
export const MAX_RES = 400;

export type ResistanceStatus = "short" | "ok";

export type ElementSummary = {
    /** What the character really has in this stage (gear total minus campaign penalty) */
    effective: number;
    /** effective - target. Negative = missing that much, positive = extra */
    delta: number;
    status: ResistanceStatus;
};

/** The campaign penalty does not apply to chaos resistance. */
export const getPenalty = (stage: ResistanceStage, element: Element) => (element === "chaos" ? 0 : stage.penalty);

export const getEffectiveRes = (total: number, stage: ResistanceStage, element: Element) =>
    total - getPenalty(stage, element);

/** Gear total needed in this stage to reach `target` after the penalty. */
export const getRequiredTotal = (target: number, stage: ResistanceStage, element: Element) =>
    target + getPenalty(stage, element);

export const getElementSummary = (
    total: number,
    stage: ResistanceStage,
    element: Element,
    target: number,
): ElementSummary => {
    const effective = getEffectiveRes(total, stage, element);
    const delta = effective - target;
    return { effective, delta, status: delta < 0 ? "short" : "ok" };
};

export const getStageSummary = (character: Character, stage: ResistanceStage, target: number) => ({
    fire: getElementSummary(character.res.fire, stage, "fire", target),
    cold: getElementSummary(character.res.cold, stage, "cold", target),
    lightning: getElementSummary(character.res.lightning, stage, "lightning", target),
    chaos: getElementSummary(character.res.chaos, stage, "chaos", target),
});

/** Parses a text input. Empty or invalid text gives undefined; the result is a whole number kept in range. */
export const parseRes = (text: string): number | undefined => {
    const trimmed = text.trim();
    if (trimmed === "" || trimmed === "-") return undefined;
    const value = Number(trimmed);
    if (!Number.isFinite(value)) return undefined;
    return Math.min(MAX_RES, Math.max(MIN_RES, Math.round(value)));
};

export const emptyRes = (): Character["res"] => ({ fire: 0, cold: 0, lightning: 0, chaos: 0 });
