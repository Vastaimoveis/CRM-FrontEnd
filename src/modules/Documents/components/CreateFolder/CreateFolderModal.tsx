
import {
  Search,
  X,
  UserRound,
  ArrowRight,
} from "lucide-react";

import type { LeadSummary } from "@/services/document/Type/documentTypes";
import { useLeadSearch } from "./hooks/useLeadsSearch";
import { useState } from "react";



interface CreateFolderModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: (lead: LeadSummary) => void;
}

export default function CreateFolderModal({
  open,
  onClose,
  onConfirm,
}: CreateFolderModalProps) {
  const {
    search,
    filteredLeads,
    loading,
    handleSearchChange,
    resetSearch,
  } = useLeadSearch(open);

  const [selectedLead, setSelectedLead] = useState<LeadSummary | null>(null);
  // PESQUISAR LEADS COM DEBOUNCE

  if (!open) return null;

  const handleConfirm = () => {
    if (!selectedLead) return;

    onConfirm(selectedLead);

    resetSearch();
    setSelectedLead(null);
  };
  const handleClose = () => {
    resetSearch();
    setSelectedLead(null);

    onClose();
  };

  return (
    <div className="
      fixed inset-0 z-50 flex items-center
      justify-center bg-black/40 p-4
    ">
      <div className="
        flex w-full max-w-lg flex-col
        overflow-hidden rounded-2xl
        border border-slate-200 bg-white
        shadow-xl
      ">

        {/* CABEÇALHO */}
        <div className="
          flex items-center justify-between
          border-b border-slate-100 px-6 py-5
        ">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Criar pasta
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Selecione o Lead que receberá a documentação.
            </p>
          </div>

          <button
            type="button"
            onClick={handleClose}
            className="
              rounded-lg p-2 text-slate-400
              transition hover:bg-slate-100
              hover:text-slate-700
            "
          >
            <X size={19} />
          </button>
        </div>

        {/* CONTEÚDO */}
        <div className="flex flex-col gap-4 p-6">

          {/* PESQUISA */}
          <div className="
            flex h-11 items-center gap-2
            rounded-xl border border-slate-200
            px-3 transition-colors
            focus-within:border-slate-400
          ">
            <Search size={18} className="text-slate-400" />

            <input
              type="text"
              value={search}
              onChange={(e) => {
                handleSearchChange(e.target.value);
                setSelectedLead(null);
              }}
              placeholder="Pesquisar Lead por nome, email ou telefone..."
              className="
                w-full bg-transparent text-sm
                text-slate-700 outline-none
                placeholder:text-slate-400
              "
            />
          </div>

          {/* RESULTADOS */}
          <div className="
            max-h-64 min-h-24 overflow-y-auto
            rounded-xl border border-slate-200
          ">
            {loading ? (
              <div className="
                flex h-24 items-center
                justify-center gap-2
              ">
                <div className="
                  h-5 w-5 animate-spin rounded-full
                  border-2 border-slate-200
                  border-t-slate-800
                " />

                <p className="text-sm text-slate-500">
                  Pesquisando Leads...
                </p>
              </div>
            ) : filteredLeads.length > 0 ? (
              filteredLeads.map((lead) => {
                const selected = selectedLead?.id === lead.id;

                return (
                  <button
                    key={lead.id}
                    type="button"
                    onClick={() => setSelectedLead(lead)}
                    className={`
    flex w-full items-center gap-3
    border-b border-slate-100
    px-4 py-3 text-left
    transition last:border-b-0
    ${selected
                        ? "bg-slate-100"
                        : "hover:bg-slate-50"
                      }
  `}
                  >
                    <div className="
    flex h-9 w-9 shrink-0
    items-center justify-center
    rounded-lg bg-slate-100
    text-slate-600
  ">
                      <UserRound size={18} />
                    </div>

                    <div className="flex flex-1 flex-col gap-0.5">
                      <span className="text-sm font-medium text-slate-800">
                        {lead.nome}
                      </span>

                      <span className="text-xs text-slate-500">
                        {lead.telefone || "Telefone não informado"}
                      </span>
                    </div>

                    {selected && (
                      <span className="text-xs font-medium text-slate-600">
                        Selecionado
                      </span>
                    )}
                  </button>
                );
              })
            ) : (
              <div className="
                flex h-24 items-center
                justify-center px-4 text-center
              ">
                <p className="text-sm text-slate-400">
                  {search.trim()
                    ? "Nenhum Lead encontrado."
                    : "Pesquise para encontrar um Lead."}
                </p>
              </div>
            )}
          </div>

          {selectedLead && (
            <p className="text-xs text-slate-500">
              Lead selecionado:{" "}
              <span className="font-semibold text-slate-700">
                {selectedLead.nome}
              </span>
            </p>
          )}
        </div>

        {/* RODAPÉ */}
        <div className="
          flex justify-end gap-2
          border-t border-slate-100
          bg-slate-50 px-6 py-4
        ">
          <button
            type="button"
            onClick={handleClose}
            className="
              rounded-xl border border-slate-200
              bg-white px-4 py-2.5
              text-sm font-medium text-slate-600
              transition hover:bg-slate-100
            "
          >
            Cancelar
          </button>

          <button
            type="button"
            disabled={!selectedLead}
            onClick={handleConfirm}
            className="
              flex items-center gap-2
              rounded-xl bg-black px-4 py-2.5
              text-sm font-medium text-white
              transition hover:bg-slate-800
              disabled:cursor-not-allowed
              disabled:opacity-40
            "
          >
            Continuar
            <ArrowRight size={16} />
          </button>
        </div>

      </div>
    </div>
  );
}
