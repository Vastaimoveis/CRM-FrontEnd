
import { useEffect, useState, type FormEvent } from "react";
import { X, FolderPlus } from "lucide-react";

import type { LeadSummary, LeadPackageRequest } from "@/services/document/Type/documentTypes";

interface CreateLeadPackageModalProps {
    open: boolean;
    lead: LeadSummary;
    perfis: string[];
    loading?: boolean;
    onClose: () => void;
    onConfirm: (data: LeadPackageRequest) => Promise<void>;
}

export default function CreateLeadPackageModal({
    open,
    lead,
    perfis,
    loading = false,
    onClose,
    onConfirm,
}: CreateLeadPackageModalProps) {
    const [nome, setNome] = useState("");
    const [perfil, setPerfil] = useState("");
    const [empreendimento, setEmpreendimento] = useState("");
    const [submitError, setSubmitError] = useState<string | null>(null);

    useEffect(() => {
        if (open) {
            setNome(lead.nome);
            setPerfil("");
            setEmpreendimento("");
            setSubmitError(null);
        }
    }, [open, lead]);

    if (!open) return null;

    const handleSubmit = async (event: FormEvent) => {
        event.preventDefault();

        if (!nome.trim()) return;

        setSubmitError(null);

        try {
            await onConfirm({
                leadId: lead.id,
                nome: nome.trim(),
                perfil: perfil || null,
                empreendimento: empreendimento.trim() || null,
            });

            onClose();
        } catch {
            setSubmitError("Não foi possível criar a pasta. Tente novamente.");
        }
    };

    return (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/40 p-4">
            <form
                onSubmit={handleSubmit}
                className="flex w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl"
            >
                {/* CABEÇALHO */}
                <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
                    <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
                            <FolderPlus size={21} />
                        </div>

                        <div>
                            <h2 className="font-semibold text-slate-900">
                                Criar pasta
                            </h2>
                            <p className="text-xs text-slate-500">
                                Configure a documentação do Lead.
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        disabled={loading}
                        className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                    >
                        <X size={19} />
                    </button>
                </div>

                {/* CAMPOS */}
                <div className="flex flex-col gap-4 p-6">
                    <div>
                        <label className="mb-1.5 block text-sm font-medium text-slate-700">
                            Lead
                        </label>

                        <input
                            value={lead.nome}
                            disabled
                            className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-500"
                        />
                    </div>

                    <div>
                        <label className="mb-1.5 block text-sm font-medium text-slate-700">
                            Nome da pasta
                        </label>

                        <input
                            value={nome}
                            onChange={(e) => setNome(e.target.value)}
                            maxLength={255}
                            required
                            placeholder="Nome da pasta"
                            className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm text-slate-700 outline-none transition focus:border-slate-400"
                        />
                    </div>

                    <div>
                        <label className="mb-1.5 block text-sm font-medium text-slate-700">
                            Perfil
                        </label>

                        <select
                            value={perfil}
                            onChange={(e) => setPerfil(e.target.value)}
                            className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-slate-400"
                        >
                            <option value="">Selecione um perfil</option>

                            {perfis.map((item) => (
                                <option key={item} value={item}>
                                    {item}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="mb-1.5 block text-sm font-medium text-slate-700">
                            Empreendimento
                        </label>

                        <input
                            value={empreendimento}
                            onChange={(e) => setEmpreendimento(e.target.value)}
                            maxLength={255}
                            placeholder="Nome do empreendimento"
                            className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm text-slate-700 outline-none transition focus:border-slate-400"
                        />
                    </div>

                    {submitError && (
                        <p className="text-sm text-red-500">
                            {submitError}
                        </p>
                    )}
                </div>

                {/* RODAPÉ */}
                <div className="flex justify-end gap-2 border-t border-slate-100 bg-slate-50 px-6 py-4">
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={loading}
                        className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-100 disabled:opacity-50"
                    >
                        Cancelar
                    </button>

                    <button
                        type="submit"
                        disabled={loading || !nome.trim()}
                        className="rounded-xl bg-black px-4 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                        {loading ? "Criando..." : "Criar pasta"}
                    </button>
                </div>
            </form>
        </div>
    );
}
