import { create } from "zustand";

type PwaState = {
    /** Set while a new version is waiting. Calling it activates that version and reloads the page. */
    applyUpdate: (() => void) | undefined;
};

// Not persisted: it only describes the current page load.
export const usePwaStore = create<PwaState>()(() => ({ applyUpdate: undefined }));
