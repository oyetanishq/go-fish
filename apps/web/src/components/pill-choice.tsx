type Props = { legend: string; name: string; options: number[]; value: number; onChange: (value: number) => void };

export default function PillChoice({ legend, name, options, value, onChange }: Props) {
	return (
		<fieldset>
			<legend>{legend}</legend>
			<div className="pills">
				{options.map((option) => (
					<label key={option} className="pill">
						<input type="radio" name={name} value={option} checked={value === option} onChange={() => onChange(option)} />
						{option}
					</label>
				))}
			</div>
		</fieldset>
	);
}
