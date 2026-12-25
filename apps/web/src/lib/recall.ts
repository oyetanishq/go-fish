import { chooseMove } from "./bot.ts";
import { DECK_SIZE, SET_COUNT, cardLabel, setName, setOf, type Card } from "./cards.ts";
import { announce, newGame, resolve, type Ask } from "./game.ts";

export type SeenAsk = Ask & { hit: boolean; /** cards per player after this ask */ counts: number[] };

export type Question = {
	prompt: string;
	hint: string;
	/** options are player indexes or half-suit indexes */
	kind: "players" | "sets";
	multiple: boolean;
	answer: number[];
	/** indexes of the asks that prove the answer */
	proof: number[];
};

export type Round = { startCounts: number[]; asks: SeenAsk[]; questions: Question[] };

const QUESTIONS_PER_ROUND = 5;

export const playerLabel = (player: number) => `Player ${player + 1}`;
export const optionLabel = (question: Question, option: number) => (question.kind === "players" ? playerLabel(option) : setName(option));
export const askSentence = ({ from, to, card, hit }: SeenAsk) => `${playerLabel(from)} asked ${playerLabel(to)} for the ${cardLabel(card)}: ${hit ? "hit" : "miss"}`;

export const isCorrect = (question: Question, picked: number[]) => picked.length === question.answer.length && question.answer.every((option) => picked.includes(option));

export function newRound(players: number, askCount: number): Round {
	const { startCounts, asks } = playAsks(players, askCount);
	return { startCounts, asks, questions: pickQuestions(asks) };
}

/** Deals until the bots play the full run without a claim, so a round is only about asks. */
function playAsks(players: number, askCount: number): Omit<Round, "questions"> {
	for (;;) {
		let game = newGame(players);
		const startCounts = game.hands.map((hand) => hand.length);
		const asks: SeenAsk[] = [];
		while (asks.length < askCount) {
			const move = chooseMove(game);
			if (move.kind === "claim") break;
			game = resolve(announce(game, move));
			asks.push({ ...move, hit: game.turn === move.from, counts: game.hands.map((hand) => hand.length) });
		}
		if (asks.length === askCount) return { startCounts, asks };
	}
}

/** Every question that the asks alone can answer, grouped by type. */
export function possibleQuestions(asks: SeenAsk[]): Question[][] {
	const indexesWhere = (test: (ask: SeenAsk) => boolean) => asks.flatMap((ask, i) => (test(ask) ? [i] : []));
	const unique = (values: number[]) => [...new Set(values)].sort((a, b) => a - b);

	const holders: Question[] = [];
	const ruledOut: Question[] = [];
	for (let card: Card = 0; card < DECK_SIZE; card++) {
		const proof = indexesWhere((ask) => ask.card === card);
		if (!proof.length) continue;
		const hits = proof.filter((i) => asks[i].hit);
		if (hits.length) {
			const last = hits[hits.length - 1];
			holders.push({ prompt: `Who has the ${cardLabel(card)}?`, hint: "Pick one player.", kind: "players", multiple: false, answer: [asks[last].from], proof: hits });
		} else {
			ruledOut.push({
				prompt: `Who can't have the ${cardLabel(card)}?`,
				hint: "Pick everyone who asked for it or was asked for it.",
				kind: "players",
				multiple: true,
				answer: unique(proof.flatMap((i) => [asks[i].from, asks[i].to])),
				proof,
			});
		}
	}

	const asked: Question[] = unique(asks.map((ask) => ask.from)).map((player) => {
		const proof = indexesWhere((ask) => ask.from === player);
		return {
			prompt: `Which half-suits did ${playerLabel(player)} ask from?`,
			hint: "Pick every one. Each ask shows they held a card there.",
			kind: "sets",
			multiple: true,
			answer: unique(proof.map((i) => setOf(asks[i].card))),
			proof,
		};
	});

	return [holders, asked, ruledOut];
}

/** Takes from each type in turn, so a round mixes them. */
function pickQuestions(asks: SeenAsk[]): Question[] {
	const groups = possibleQuestions(asks).map(shuffled);
	const picked: Question[] = [];
	while (picked.length < QUESTIONS_PER_ROUND && groups.some((group) => group.length)) {
		for (const group of groups) {
			const question = group.pop();
			if (question && picked.length < QUESTIONS_PER_ROUND) picked.push(question);
		}
	}
	return shuffled(picked);
}

function shuffled<T>(items: T[]): T[] {
	const result = [...items];
	for (let i = result.length - 1; i > 0; i--) {
		const j = Math.floor(Math.random() * (i + 1));
		[result[i], result[j]] = [result[j], result[i]];
	}
	return result;
}

export const ALL_SETS = Array.from({ length: SET_COUNT }, (_, set) => set);
