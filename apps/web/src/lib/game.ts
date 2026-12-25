import { DECK_SIZE, SET_COUNT, SET_SIZE, cardsInSet, setOf, type Card } from "./cards.ts";

/** Players are 0-based here and shown as 1-based. Player 0 is the user. Even indexes are team 0, odd are team 1. */
export type Team = 0 | 1;
export type SetResult = Team | "void";

export type Ask = { kind: "ask"; from: number; to: number; card: Card };
/** holders[i] is the player named for the i-th card of the set */
export type Claim = { kind: "claim"; by: number; set: number; holders: number[] };
export type Move = Ask | Claim;

export type Outcome = (Ask & { hit: boolean }) | (Claim & { actual: number[]; result: SetResult });

/** What the whole table can work out from public moves alone. Player sets are bitmasks. */
export type PublicInfo = {
	/** players who could hold each card */
	possible: number[];
	/** the fewest cards of each half-suit a player must hold: atLeast[player][set] */
	atLeast: number[][];
};

export type Game = {
	hands: Card[][];
	turn: number;
	sets: (SetResult | null)[];
	info: PublicInfo;
	/** announced, not yet resolved */
	pending: Move | null;
	last: Outcome | null;
	history: Outcome[];
	over: boolean;
};

export const PLAYER_COUNTS = [4, 6, 8, 10, 12];

/** Cards each player is dealt. 48 cards don't split evenly between 10 players. */
export const dealCounts = (players: number) => Array.from({ length: players }, (_, p) => Math.floor(DECK_SIZE / players) + (p < DECK_SIZE % players ? 1 : 0));

export const teamOf = (player: number) => (player % 2) as Team;

export const teamMembers = (game: Game, team: Team) => game.hands.map((_, p) => p).filter((p) => teamOf(p) === team);

export const scoreOf = (game: Game, team: Team) => game.sets.filter((result) => result === team).length;

export function newGame(players: number): Game {
	const deck = Array.from({ length: DECK_SIZE }, (_, i) => i);
	for (let i = deck.length - 1; i > 0; i--) {
		const j = Math.floor(Math.random() * (i + 1));
		[deck[i], deck[j]] = [deck[j], deck[i]];
	}
	const hands: Card[][] = Array.from({ length: players }, () => []);
	deck.forEach((card, i) => hands[i % players].push(card));

	return {
		hands: hands.map(sorted),
		turn: Math.floor(Math.random() * players),
		sets: Array(SET_COUNT).fill(null),
		info: {
			possible: Array(DECK_SIZE).fill((1 << players) - 1),
			atLeast: hands.map(() => Array(SET_COUNT).fill(0)),
		},
		pending: null,
		last: null,
		history: [],
		over: false,
	};
}

const sorted = (cards: Card[]) => [...cards].sort((a, b) => a - b);

/** Opponents who still hold cards, so can be asked. */
export const askableOpponents = (game: Game, player: number) => game.hands.map((_, p) => p).filter((p) => teamOf(p) !== teamOf(player) && game.hands[p].length > 0);

/** Cards the player may ask for: missing cards from half-suits they hold. */
export function askableCards(game: Game, player: number): Card[] {
	const hand = game.hands[player];
	const held = new Set(hand.map(setOf));
	return [...held].flatMap(cardsInSet).filter((card) => !hand.includes(card));
}

export function isLegal(game: Game, move: Move): boolean {
	if (game.over || game.pending) return false;
	if (move.kind === "ask") {
		return move.from === game.turn && askableOpponents(game, move.from).includes(move.to) && askableCards(game, move.from).includes(move.card);
	}
	return (
		move.by === game.turn &&
		game.sets[move.set] === null &&
		move.holders.length === SET_SIZE &&
		move.holders.every((p) => p >= 0 && p < game.hands.length && teamOf(p) === teamOf(move.by))
	);
}

export const announce = (game: Game, move: Move): Game => (isLegal(game, move) ? { ...game, pending: move, last: null } : game);

export function resolve(game: Game): Game {
	const move = game.pending;
	if (!move) return game;
	return move.kind === "ask" ? resolveAsk(game, move) : resolveClaim(game, move);
}

function resolveAsk(game: Game, ask: Ask): Game {
	const { from, to, card } = ask;
	const set = setOf(card);
	const hit = game.hands[to].includes(card);
	const possible = [...game.info.possible];
	const atLeast = game.info.atLeast.map((row) => [...row]);
	let hands = game.hands;

	// Asking proves the asker holds another card of this half-suit.
	atLeast[from][set] = Math.max(atLeast[from][set], 1);
	if (hit) {
		hands = hands.map((hand, p) => (p === to ? hand.filter((c) => c !== card) : p === from ? sorted([...hand, card]) : hand));
		possible[card] = 1 << from;
		atLeast[from][set] += 1;
		atLeast[to][set] = Math.max(atLeast[to][set] - 1, 0);
	} else {
		possible[card] &= ~((1 << from) | (1 << to));
	}

	const outcome: Outcome = { ...ask, hit };
	return { ...game, hands, info: { possible, atLeast }, turn: hit ? from : to, pending: null, last: outcome, history: [...game.history, outcome] };
}

function resolveClaim(game: Game, claim: Claim): Game {
	const { by, set, holders } = claim;
	const team = teamOf(by);
	const cards = cardsInSet(set);
	const actual = cards.map((card) => game.hands.findIndex((hand) => hand.includes(card)));

	let result: SetResult = "void";
	if (actual.some((p) => teamOf(p) !== team)) result = (1 - team) as Team;
	else if (actual.every((p, i) => p === holders[i])) result = team;

	const hands = game.hands.map((hand) => hand.filter((card) => setOf(card) !== set));
	const sets = game.sets.map((r, s) => (s === set ? result : r));
	const info = {
		possible: game.info.possible.map((mask, card) => (setOf(card) === set ? 0 : mask)),
		atLeast: game.info.atLeast.map((row) => row.map((n, s) => (s === set ? 0 : n))),
	};

	// A correct claim keeps the turn. Any wrong claim hands it to the other team.
	const nextTeam = (result === team ? team : 1 - team) as Team;
	const outcome: Outcome = { ...claim, actual, result };
	return {
		...game,
		hands,
		sets,
		info,
		turn: nextPlayerWithCards(hands, by, nextTeam),
		pending: null,
		last: outcome,
		history: [...game.history, outcome],
		over: sets.every((r) => r !== null),
	};
}

/** The first player with cards from `start` around the circle, trying `team` before the other team. */
function nextPlayerWithCards(hands: Card[][], start: number, team: Team) {
	const order = hands.map((_, i) => (start + i) % hands.length).filter((p) => hands[p].length > 0);
	return order.find((p) => teamOf(p) === team) ?? order[0] ?? start;
}
