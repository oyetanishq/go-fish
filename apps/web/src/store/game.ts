import { create } from "zustand";
import { persist } from "zustand/middleware";
import { chooseMove } from "@/lib/bot";
import { announce, newGame, resolve, type Game, type Move } from "@/lib/game";

export const USER = 0;

type GameStore = {
	game: Game | null;
	ended: boolean;
	start: (players: number) => void;
	/** Resolves the announced move, or announces the next bot's move. */
	next: () => void;
	play: (move: Move) => void;
	end: () => void;
	reset: () => void;
};

export const useGameStore = create<GameStore>()(
	persist(
		(set) => ({
			game: null,
			ended: false,
			start: (players) => set({ game: newGame(players), ended: false }),
			next: () =>
				set(({ game, ended }) => {
					if (!game || ended) return {};
					if (game.pending) {
						const resolved = resolve(game);
						return { game: resolved, ended: resolved.over };
					}
					return game.turn === USER ? {} : { game: announce(game, chooseMove(game)) };
				}),
			play: (move) => set(({ game, ended }) => (game && !ended ? { game: announce(game, move) } : {})),
			end: () => set({ ended: true }),
			reset: () => set({ game: null, ended: false }),
		}),
		{
			name: "go-fish-game",
			// Raise this when the shape of Game changes: saves from older versions are then dropped.
			version: 1,
			// Finished games are not worth restoring.
			partialize: ({ game, ended }) => ({ game: ended ? null : game }),
		},
	),
);
