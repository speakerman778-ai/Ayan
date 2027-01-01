export function Chips({
  label,
  options,
  value,
  onToggle,
}: {
  label: string;
  options: { id: string; name: string }[];
  value: string[];
  onToggle: (id: string) => void;
}) {
  return (
    <fieldset className="chips">
      <legend>{label}</legend>
      <div>
        {options.map((o) => (
          <button type="button" key={o.id} aria-pressed={value.includes(o.id)} onClick={() => onToggle(o.id)}>
            {o.name}
          </button>
        ))}
      </div>
    </fieldset>
  );
}
