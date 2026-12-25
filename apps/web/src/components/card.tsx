import { cardLabel, isRedSet, setOf, type Card } from "@/lib/cards";

export default function CardFace({ card }: { card: Card }) {
	return <span className={`card-face ${isRedSet(setOf(card)) ? "is-red" : ""}`}>{cardLabel(card)}</span>;
}
