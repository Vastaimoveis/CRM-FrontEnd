
interface Props {
  type: "funnel" | "pie" | "bar";
  setType: (type: "funnel" | "pie" | "bar") => void;
}

const options = [
  { value: "funnel", label: "Funil" },
  { value: "pie", label: "Pizza" },
  { value: "bar", label: "Colunas" }
] as const;

export default function ChartSwitcher({ type, setType }: Props) {
  return (
    <div
      className="
        grid grid-cols-3 gap-1 rounded-xl
        border border-slate-200 bg-slate-100 p-1
      "
      role="group"
      aria-label="Tipo de visualização"
    >
      {options.map(option => {
        const active = type === option.value;

        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            onClick={() => setType(option.value)}
            className={`
              rounded-lg px-2 py-2 text-sm font-medium
              transition-all
              ${active
                ? "bg-black text-white shadow-sm"
                : "text-slate-600 hover:bg-white hover:text-slate-900"
              }
            `}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
