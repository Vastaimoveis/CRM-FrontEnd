
import { useState } from "react";
import type { Lead } from "@/shared/types/LeadType";
import FileInput from "./FileInput";
import { useToast } from "@/app/providers/Toast/ToastProvider";

interface Props {
  lead: Lead;
  onClose: () => void;
}

export default function LeadDocumentsModal({ lead, onClose }: Props) {
  const [estadoCivil, setEstadoCivil] = useState("");
  const { showToast } = useToast();

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    // Futuramente: montar FormData e enviar ao backend.
    console.log("Formulário enviado para:", lead.nome);
    console.log("Estado Civil:", estadoCivil);

    showToast("Lead enviado com sucesso", "success");
    onClose();
  };

  return (
    <div className="
      fixed inset-0 z-50 flex items-center justify-center
      bg-black/50 p-3 sm:p-5
    ">
      <div className="
        flex max-h-[92dvh] w-full max-w-2xl
        flex-col overflow-hidden rounded-2xl
        bg-white shadow-2xl
      ">

        {/* Header */}
        <header className="flex shrink-0 items-center justify-between gap-3 border-b p-4 sm:p-5">
          <div className="min-w-0">
            <h2 className="truncate text-lg font-bold text-gray-900">
              Documentos de {lead.nome}
            </h2>
            <p className="truncate text-sm text-gray-500">
              {lead.email}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="shrink-0 rounded-lg bg-gray-100 px-3 py-2 text-sm font-semibold text-gray-600 transition hover:bg-gray-200"
          >
            Fechar
          </button>
        </header>

        {/* Formulário */}
        <form
          onSubmit={handleSubmit}
          className="min-h-0 flex-1 space-y-5 overflow-y-auto p-4 sm:p-5"
        >
          <FileInput label="RG / CNH / CPF / RNM" />

          <div>
            <label className="mb-1 block text-sm font-semibold text-gray-700">
              Certidão de Estado Civil
            </label>

            <select
              className="
                w-full rounded-lg border border-gray-300
                bg-white p-3 text-sm outline-none
                focus:border-blue-500 focus:ring-2 focus:ring-blue-100
              "
              value={estadoCivil}
              onChange={(e) => setEstadoCivil(e.target.value)}
            >
              <option value="">Selecione</option>
              <option value="Nascimento">Nascimento</option>
              <option value="Casamento">Casamento</option>
              <option value="Divórcio">Divórcio</option>
              <option value="Viúvo">Viúvo</option>
              <option value="União Estável">União Estável</option>
            </select>
          </div>

          {estadoCivil && (
            <FileInput label={`Certidão de ${estadoCivil}`} />
          )}

          <FileInput label="Holerite" />
          <FileInput label="Carteira de Trabalho" />
          <FileInput label="FGTS" />
          <FileInput label="Imposto de Renda" />

          <div className="flex flex-col-reverse gap-2 border-t pt-4 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-semibold text-gray-600 transition hover:bg-gray-50"
            >
              Cancelar
            </button>

            <button
              type="submit"
              className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              Enviar documentos
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
