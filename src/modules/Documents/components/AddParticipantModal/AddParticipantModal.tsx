
import { useState, type FormEvent } from "react";
import { X, UserPlus } from "lucide-react";

import {
    createPackageParticipant,
} from "@/services/document/documentService";

import type {
    LeadPackageParticipantRequest,
} from "@/services/document/Type/documentTypes";

interface AddParticipantModalProps {
    open: boolean;
    packageId: string;
    onClose: () => void;
    onCreated: () => Promise<void>;
}

export default function AddParticipantModal({
    open,
    packageId,
    onClose,
    onCreated,
}: AddParticipantModalProps) {
    const [nome, setNome] = useState("");
    const [cpf, setCpf] = useState("");
    const [email, setEmail] = useState("");
    const [telefone, setTelefone] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    if (!open) return null;

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (!nome.trim()) {
            setError("Informe o nome do participante.");
            return;
        }

        const request: LeadPackageParticipantRequest = {
            nome: nome.trim(),
            cpf: cpf.trim(),
            email: email.trim(),
            telefone: telefone.trim(),
            tipo: "SECUNDARIO",
        };

        try {
            setLoading(true);
            setError(null);

            await createPackageParticipant(packageId, request);
            await onCreated();

            setNome("");
            setCpf("");
            setEmail("");
            setTelefone("");

            onClose();
        } catch (err) {
            console.error("Erro ao cadastrar participante:", err);
            setError("Não foi possível cadastrar o participante.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/50 p-4">
            <form
                onSubmit={handleSubmit}
                className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl"
            >
                <header className="mb-6 flex items-center justify-between">
                    <div>
                        <div className="flex items-center gap-2">
                            <UserPlus size={20} />
                            <h2 className="text-lg font-semibold">
                                Adicionar participante
                            </h2>
                        </div>

                        <p className="mt-1 text-sm text-slate-500">
                            Cadastre um participante secundário nesta pasta.
                        </p>
                    </div>

                    <button type="button" onClick={onClose}>
                        <X size={20} />
                    </button>
                </header>

                <div className="space-y-4">
                    <div>
                        <label className="mb-1 block text-sm font-medium">
                            Nome *
                        </label>
                        <input
                            value={nome}
                            onChange={(e) => setNome(e.target.value)}
                            maxLength={150}
                            required
                            className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-slate-500"
                            placeholder="Nome completo"
                        />
                    </div>

                    <div>
                        <label className="mb-1 block text-sm font-medium">
                            CPF
                        </label>
                        <input
                            value={cpf}
                            onChange={(e) => setCpf(e.target.value)}
                            maxLength={14}
                            className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-slate-500"
                            placeholder="000.000.000-00"
                        />
                    </div>

                    <div>
                        <label className="mb-1 block text-sm font-medium">
                            E-mail
                        </label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            maxLength={150}
                            className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-slate-500"
                            placeholder="email@exemplo.com"
                        />
                    </div>

                    <div>
                        <label className="mb-1 block text-sm font-medium">
                            Telefone
                        </label>
                        <input
                            value={telefone}
                            onChange={(e) => setTelefone(e.target.value)}
                            maxLength={20}
                            className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-slate-500"
                            placeholder="(00) 00000-0000"
                        />
                    </div>
                </div>

                {error && (
                    <p className="mt-4 text-sm text-red-600">{error}</p>
                )}

                <footer className="mt-6 flex justify-end gap-3">
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm"
                    >
                        Cancelar
                    </button>

                    <button
                        type="submit"
                        disabled={loading}
                        className="rounded-xl bg-black px-5 py-2.5 text-sm font-medium text-white disabled:opacity-50"
                    >
                        {loading ? "Salvando..." : "Cadastrar participante"}
                    </button>
                </footer>
            </form>
        </div>
    );
}
