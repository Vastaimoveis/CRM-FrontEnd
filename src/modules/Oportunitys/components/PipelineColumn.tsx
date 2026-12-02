
import { LeadStatus, type Lead } from "@/shared/types/LeadType";
import LeadCard from "./LeadCard";

interface Props {
  status: LeadStatus;
  leads: Lead[];
  totalElements: number;
  loading: boolean;
  loadingMore: boolean;
  hasMore: boolean;
  onLoadMore: () => void;
  onOpenNotes: (lead: Lead) => void;
}

const STATUS_STYLES: Record<string, string> = {
  ATENDIMENTO: "bg-blue-500",
  AGUARDANDO: "bg-amber-500",
  VISITA: "bg-violet-500",
  NEGOCIACAO: "bg-orange-500",
  VENDA: "bg-emerald-500",
};

export default function PipelineColumn({
  status,
  leads,
  totalElements,
  loading,
  loadingMore,
  hasMore,
  onLoadMore,
  onOpenNotes,
}: Props) {
  return (
    <section className="
      flex h-full min-h-0 min-w-0 flex-col
      overflow-hidden rounded-2xl border border-gray-200
      bg-gray-100/80 shadow-sm
    ">

      {/* Cabeçalho */}
      <header className="shrink-0 border-b border-gray-200 bg-white p-3 sm:p-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <span
              className={`h-2.5 w-2.5 shrink-0 rounded-full ${
                STATUS_STYLES[status] ?? "bg-gray-400"
              }`}
            />

            <h2 className="truncate text-sm font-bold text-gray-800 sm:text-base">
              {status.replaceAll("_", " ")}
            </h2>
          </div>

          <span className="shrink-0 rounded-full bg-gray-100 px-2.5 py-1 text-xs font-semibold text-gray-600">
            {totalElements}
          </span>
        </div>
      </header>

      {/* Conteúdo */}
      <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-2.5 sm:p-3">

        {loading ? (
          <div className="flex flex-col items-center justify-center gap-2 py-10">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-gray-300 border-t-blue-600" />
            <p className="text-sm text-gray-500">
              Carregando oportunidades...
            </p>
          </div>
        ) : leads.length > 0 ? (
          leads.map((lead) => (
            <LeadCard
              key={lead.id}
              lead={lead}
              onOpenNotes={onOpenNotes}
            />
          ))
        ) : (
          <div className="rounded-xl border border-dashed border-gray-300 bg-white/60 px-3 py-8 text-center">
            <p className="text-sm font-medium text-gray-500">
              Nenhuma oportunidade
            </p>
            <p className="mt-1 text-xs text-gray-400">
              Não existem leads nesta etapa.
            </p>
          </div>
        )}

        {loadingMore && (
          <p className="py-2 text-center text-xs text-gray-500">
            Carregando mais oportunidades...
          </p>
        )}

        {hasMore && !loading && (
          <button
            onClick={onLoadMore}
            disabled={loadingMore}
            className="
              w-full rounded-xl border border-gray-200 bg-white
              px-3 py-2.5 text-sm font-semibold text-gray-600
              transition hover:border-blue-300 hover:bg-blue-50
              hover:text-blue-700
              disabled:cursor-not-allowed disabled:opacity-50
            "
          >
            {loadingMore ? "Carregando..." : "Carregar mais"}
          </button>
        )}

      </div>
    </section>
  );
}
