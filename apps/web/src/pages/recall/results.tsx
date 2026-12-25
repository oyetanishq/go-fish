import { isCorrect, optionLabel, type Round } from "@/lib/recall";

type Props = { round: Round; answers: number[][]; onAgain: () => void; onSettings: () => void };

export default function Results({ round, answers, onAgain, onSettings }: Props) {
	const { questions } = round;
	const score = questions.filter((question, i) => isCorrect(question, answers[i])).length;
	const list = (i: number, options: number[]) => options.map((option) => optionLabel(questions[i], option)).join(", ");

	return (
		<div className="page">
			<h1>
				You remembered {score} of {questions.length}
			</h1>
			<div className="actions">
				<button type="button" className="btn btn-primary" onClick={onAgain}>
					Another round
				</button>
				<button type="button" className="btn" onClick={onSettings}>
					Change settings
				</button>
			</div>
			<ol className="review">
				{questions.map((question, i) => {
					const correct = isCorrect(question, answers[i]);
					return (
						<li key={question.prompt}>
							<h2>{question.prompt}</h2>
							<p className={correct ? "is-hit" : "is-miss"}>
								{correct ? "Correct" : "You said"}: {list(i, answers[i])}
							</p>
							{!correct && <p>Answer: {list(i, question.answer)}</p>}
						</li>
					);
				})}
			</ol>
		</div>
	);
}
