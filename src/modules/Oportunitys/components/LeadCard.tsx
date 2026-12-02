
import type { Lead } from "@/shared/types/LeadType";

interface Props {
  lead: Lead;
  onOpenNotes: (lead: Lead) => void;
}

export default function LeadCard({ lead, onOpenNotes }: Props) {
  return (
    <article className="
      group min-w-0 rounded-xl border border-gray-200
      bg-white p-3 shadow-sm transition
      hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md
    ">
      <div className="min-w-0">
        <h3 className="wrap-break-word text-sm font-bold text-gray-900">
          {lead.nome}
        </h3>

        <div className="mt-2 space-y-1">
          <p className="break-all text-xs text-gray-500">
            {lead.email || "E-mail não informado"}
          </p>

          <p className="text-xs text-gray-500">
            {lead.telefone || "Telefone não informado"}
          </p>
        </div>
      </div>

      <div className="mt-3 flex justify-end border-t border-gray-100 pt-2">
        <button
          onClick={() => onOpenNotes(lead)}
          className={`
            rounded-lg px-3 py-2 text-xs font-semibold
            transition active:scale-95
            ${
              lead.hasNotes
                ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }
          `}
        >
          {lead.hasNotes ? "Visualizar notas" : "Adicionar nota"}
        </button>
      </div>
    </article>
  );
}
