import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { emptyRes } from "../lib/resistance";
import type { Character, Element } from "../types/ResistanceTypes";

type ResistanceState = {
    characters: Character[];
    selectedId: string | undefined;
    /** Resistance you want to end up with in each stage */
    target: number;
    addCharacter: (name: string) => void;
    renameCharacter: (id: string, name: string) => void;
    removeCharacter: (id: string) => void;
    selectCharacter: (id: string) => void;
    setRes: (id: string, element: Element, value: number) => void;
    setTarget: (target: number) => void;
};

export const useResistanceStore = create<ResistanceState>()(
    persist(
        (set) => ({
            characters: [],
            selectedId: undefined,
            target: 75,
            addCharacter: (name) =>
                set((state) => {
                    const character: Character = { id: crypto.randomUUID(), name, res: emptyRes() };
                    return { characters: [...state.characters, character], selectedId: character.id };
                }),
            renameCharacter: (id, name) =>
                set((state) => ({
                    characters: state.characters.map((character) =>
                        character.id === id ? { ...character, name } : character,
                    ),
                })),
            removeCharacter: (id) =>
                set((state) => {
                    const characters = state.characters.filter((character) => character.id !== id);
                    const selectedId = state.selectedId === id ? characters[0]?.id : state.selectedId;
                    return { characters, selectedId };
                }),
            selectCharacter: (id) => set({ selectedId: id }),
            setRes: (id, element, value) =>
                set((state) => ({
                    characters: state.characters.map((character) =>
                        character.id === id ? { ...character, res: { ...character.res, [element]: value } } : character,
                    ),
                })),
            setTarget: (target) => set({ target }),
        }),
        {
            name: "poe2c:v1:resistance",
            version: 1,
            storage: createJSONStorage(() => localStorage),
            partialize: (state) => ({
                characters: state.characters,
                selectedId: state.selectedId,
                target: state.target,
            }),
        },
    ),
);
