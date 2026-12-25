/** A card is 0-47. Every six cards form one half-suit: low (2-7) or high (9-A) of a suit. The 8s are not used. */
export type Card = number;

export const SET_COUNT = 8;
export const SET_SIZE = 6;
export const DECK_SIZE = SET_COUNT * SET_SIZE;

/** Suits are always shown in this order. */
export const SUIT_SYMBOLS = ["♥", "♦", "♣", "♠"];
const SUIT_NAMES = ["hearts", "diamonds", "clubs", "spades"];
const RANKS = [
	["2", "3", "4", "5", "6", "7"],
	["9", "10", "J", "Q", "K", "A"],
];

export const setOf = (card: Card) => Math.floor(card / SET_SIZE);
export const cardsInSet = (set: number): Card[] => Array.from({ length: SET_SIZE }, (_, i) => set * SET_SIZE + i);
export const isRedSet = (set: number) => set < 4;

export const cardLabel = (card: Card) => RANKS[setOf(card) % 2][card % SET_SIZE] + SUIT_SYMBOLS[Math.floor(setOf(card) / 2)];
/** "low spades" */
export const setName = (set: number) => (set % 2 ? "high " : "low ") + SUIT_NAMES[Math.floor(set / 2)];
