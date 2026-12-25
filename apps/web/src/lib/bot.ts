import { SET_COUNT, cardsInSet, setOf, type Card } from "./cards.ts";
import { askableCards, askableOpponents, teamMembers, teamOf, type Ask, type Game, type Move } from "./game.ts";

const isSingle = (mask: number) => mask !== 0 && (mask & (mask - 1)) === 0;

/**
 * Who could hold each card, as seen by one player: their own hand, the public moves and the
 * card counts on the table. Never looks at another player's hand.
 */
export function deduce(game: Game, viewer: number): number[] {
	const possible = game.info.possible.map((mask, card) => {
		if (game.sets[setOf(card)] !== null) return 0;
		return game.hands[viewer].includes(card) ? 1 << viewer : mask & ~(1 << viewer);
	});
	const counts = game.hands.map((hand) => hand.length);
	const allCards = possible.map((_, card) => card);

	let changed = true;
	const update = (card: Card, mask: number) => {
		if (possible[card] !== mask) {
			possible[card] = mask;
			changed = true;
		}
	};
	const known = (cards: Card[], bit: number) => cards.filter((card) => possible[card] === bit);
	const candidates = (cards: Card[], bit: number) => cards.filter((card) => possible[card] & bit);
	const ruleOut = (cards: Card[], bit: number) => candidates(cards, bit).forEach((card) => possible[card] !== bit && update(card, possible[card] & ~bit));
	const confirm = (cards: Card[], bit: number) => candidates(cards, bit).forEach((card) => update(card, bit));

	while (changed) {
		changed = false;
		counts.forEach((count, p) => {
			const bit = 1 << p;
			if (known(allCards, bit).length === count) ruleOut(allCards, bit);
			else if (candidates(allCards, bit).length === count) confirm(allCards, bit);
		});
		for (let set = 0; set < SET_COUNT; set++) {
			if (game.sets[set] !== null) continue;
			const cards = cardsInSet(set);
			const least = counts.map((_, p) => Math.max(game.info.atLeast[p][set], known(cards, 1 << p).length));
			const full = least.reduce((a, b) => a + b, 0) === cards.length;
			least.forEach((n, p) => {
				const bit = 1 << p;
				if (n > 0 && candidates(cards, bit).length === n) confirm(cards, bit);
				else if (full && known(cards, bit).length === n) ruleOut(cards, bit);
			});
		}
	}
	return possible;
}

export function chooseMove(game: Game): Move {
	const me = game.turn;
	const possible = deduce(game, me);
	const team = teamMembers(game, teamOf(me));
	const teamMask = team.reduce((mask, p) => mask | (1 << p), 0);

	const ours = game.sets.map((_, set) => set).filter((set) => game.sets[set] === null && cardsInSet(set).every((card) => (possible[card] & ~teamMask) === 0));
	const unsure = (set: number) => cardsInSet(set).filter((card) => !isSingle(possible[card])).length;

	const certain = ours.find((set) => unsure(set) === 0);
	if (certain !== undefined) return claim(game, me, certain, possible);

	const ask = bestAsk(game, me, possible, teamMask);
	if (ask) return ask;

	// Nothing useful left to ask: our team must hold every half-suit in this hand, so make the best guess.
	const [set] = ours.sort((a, b) => unsure(a) - unsure(b));
	return claim(game, me, set, possible);
}

function bestAsk(game: Game, me: number, possible: number[], teamMask: number): Ask | null {
	const freeSlots = game.hands.map((hand, p) => hand.length - possible.filter((mask) => mask === 1 << p).length);
	const opponents = askableOpponents(game, me);
	let best: Ask | null = null;
	let bestScore = -1;

	for (const card of askableCards(game, me)) {
		const set = setOf(card);
		const cards = cardsInSet(set);
		const weights = game.hands.map((_, p) => {
			if (!(possible[card] & (1 << p))) return 0;
			const owesCard = game.info.atLeast[p][set] > cards.filter((c) => possible[c] === 1 << p).length;
			return Math.max(freeSlots[p], 1) * (owesCard ? 3 : 1);
		});
		const total = weights.reduce((a, b) => a + b, 0);
		const securedByTeam = cards.filter((c) => possible[c] && (possible[c] & ~teamMask) === 0).length;

		for (const to of opponents) {
			if (!weights[to]) continue;
			const score = weights[to] / total + securedByTeam * 0.05 + Math.random() * 0.02;
			if (score > bestScore) {
				bestScore = score;
				best = { kind: "ask", from: me, to, card };
			}
		}
	}
	return best;
}

function claim(game: Game, by: number, set: number, possible: number[]): Move {
	const cards = cardsInSet(set);
	const team = teamMembers(game, teamOf(by));
	const slots = game.hands.map((hand) => hand.length);
	const holders: number[] = [];

	const assign = (i: number): boolean => {
		if (i === cards.length) return true;
		for (const p of team) {
			if (!(possible[cards[i]] & (1 << p)) || slots[p] === 0) continue;
			slots[p]--;
			holders[i] = p;
			if (assign(i + 1)) return true;
			slots[p]++;
		}
		return false;
	};
	if (!assign(0)) cards.forEach((card, i) => (holders[i] = team.find((p) => possible[card] & (1 << p)) ?? by));
	return { kind: "claim", by, set, holders };
}
