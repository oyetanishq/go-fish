import { useState } from "react";
import CardTable from "@/components/card-table";
import { focusOnMount } from "@/lib/focus";
import { ALL_SETS, askSentence, isCorrect, optionLabel, type Round } from "@/lib/recall";

export default function Quiz({ round, onDone }: { round: Round; onDone: (answers: number[][]) => void }) {
	const [answers, setAnswers] = useState<number[][]>([]);
	const [picked, setPicked] = useState<number[]>([]);
	const [checked, setChecked] = useState(false);

	const question = round.questions[answers.length];
	const isLast = answers.length === round.questions.length - 1;
	const correct = isCorrect(question, picked);
	const lastAsk = round.asks[round.asks.length - 1];
	const players = round.startCounts.map((_, p) => p);
	const options = question.kind === "players" ? players : ALL_SETS;
	const proof = round.asks[question.proof[question.proof.length - 1]];

	const toggle = (option: number) => {
		if (!question.multiple) setPicked([option]);
		else setPicked(picked.includes(option) ? picked.filter((p) => p !== option) : [...picked, option]);
	};

	const submit = () => {
		if (!checked) {
			setChecked(true);
			return;
		}
		const next = [...answers, picked];
		if (isLast) {
			onDone(next);
			return;
		}
		setAnswers(next);
		setPicked([]);
		setChecked(false);
	};

	const optionClass = (option: number) => {
		if (!checked) return "pill";
		if (question.answer.includes(option)) return "pill is-answer";
		return picked.includes(option) ? "pill is-wrong" : "pill";
	};

	return (
		<div className="board">
			<h1 className="visually-hidden">Recall check: questions</h1>
			<CardTable
				counts={lastAsk.counts}
				ask={checked && question.kind === "players" ? { ...proof, state: proof.hit ? "hit" : "miss" } : null}
				selected={question.kind === "players" ? picked : []}
				selectable={question.kind === "players" && !checked ? players : []}
				onSelect={toggle}
				showYou={false}
				label={`${players.length} players in a circle.`}
			/>
			<form
				className="board-side"
				onSubmit={(event) => {
					event.preventDefault();
					if (picked.length) submit();
				}}
			>
				<p className="note">
					Question {answers.length + 1} of {round.questions.length}
				</p>
				<fieldset key={answers.length} ref={focusOnMount} tabIndex={-1} disabled={checked} className="question-set">
					<legend className="question">{question.prompt}</legend>
					<p className="note">{question.hint}</p>
					<div className={`pills ${question.kind === "sets" ? "set-options" : ""}`}>
						{options.map((option) => (
							<label key={`${answers.length}-${option}`} className={optionClass(option)}>
								<input type={question.multiple ? "checkbox" : "radio"} name="answer" checked={picked.includes(option)} onChange={() => toggle(option)} />
								{question.kind === "players" ? (
									<>
										<span className="visually-hidden">Player </span>
										{option + 1}
									</>
								) : (
									optionLabel(question, option)
								)}
							</label>
						))}
					</div>
				</fieldset>
				<button type="submit" className="btn btn-primary" disabled={!picked.length}>
					{!checked ? "Check answer" : isLast ? "See results" : "Next question"}
				</button>
				<div className="feedback" aria-live="polite">
					{checked && (
						<>
							<h2 className={correct ? "is-hit" : "is-miss"}>{correct ? "Correct" : "Not quite"}</h2>
							{!correct && <p>Answer: {question.answer.map((option) => optionLabel(question, option)).join(", ")}</p>}
							<p>What you saw:</p>
							<ul>
								{question.proof.map((i) => (
									<li key={i}>{askSentence(round.asks[i])}</li>
								))}
							</ul>
						</>
					)}
				</div>
			</form>
		</div>
	);
}
