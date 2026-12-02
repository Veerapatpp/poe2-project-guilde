import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { copyBuild, createBuild, removeBuild, updateBuild } from "../lib/builds";
import type { Build, SharedBuild } from "../types/BuildTypes";

type BuildState = {
    builds: Build[];
    addBuild: (draft: SharedBuild) => void;
    editBuild: (id: string, draft: SharedBuild) => void;
    deleteBuild: (id: string) => void;
    duplicateBuild: (id: string, suffix: string) => void;
};

export const useBuildStore = create<BuildState>()(
    persist(
        (set) => ({
            builds: [],
            addBuild: (draft) =>
                set((state) => ({ builds: [createBuild(draft, crypto.randomUUID(), Date.now()), ...state.builds] })),
            editBuild: (id, draft) => set((state) => ({ builds: updateBuild(state.builds, id, draft, Date.now()) })),
            deleteBuild: (id) => set((state) => ({ builds: removeBuild(state.builds, id) })),
            duplicateBuild: (id, suffix) =>
                set((state) => {
                    const source = state.builds.find((build) => build.id === id);
                    if (!source) return state;
                    return { builds: [copyBuild(source, crypto.randomUUID(), Date.now(), suffix), ...state.builds] };
                }),
        }),
        {
            name: "poe2c:v1:builds",
            version: 1,
            storage: createJSONStorage(() => localStorage),
            partialize: (state) => ({ builds: state.builds }),
        },
    ),
);
