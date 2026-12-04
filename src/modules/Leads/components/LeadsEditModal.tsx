
import { useEffect, useState, type FormEvent } from "react";

import {
    LeadOrigem,
    LeadStatus,
    type Lead
} from "@/shared/types/LeadType";

import type { UpdateLeadDto } from "@/services/leads/types/leads";

import { validatePhone } from "@/shared/utils/validatePhone";
import { formatPhone } from "@/shared/utils/formatPhone";

import { useToast } from "@/app/providers/Toast/ToastProvider";

import { Can } from "@/shared/components/Can";
import { PermissionName } from "@/services/permission/permissionTypes";

interface Props {
    lead: Lead | null;
    open: boolean;
    loading?: boolean;
    onClose: () => void;
    onSave: (id: string, data: UpdateLeadDto) => Promise<boolean>;
}

export default function LeadEditModal({
    lead,
    open,
    onClose,
    onSave,
    loading = false
}: Props) {
    const [form, setForm] = useState<UpdateLeadDto>({
        nome: "",
        email: "",
        telefone: "",
        status: LeadStatus.CADASTRADO,
        origem: LeadOrigem.CRM
    });

    const { showToast } = useToast();

    useEffect(() => {
        if (!lead) return;

        setForm({
            nome: lead.nome,
            email: lead.email,
            telefone: lead.telefone,
            status: lead.status,
            origem: lead.origem,
        });
    }, [lead]);

    function handleClose() {
        if (loading) return;
        onClose();
    }

    async function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();

        if (!open || !lead || loading) return;

        if (form.nome.trim().length < 3) {
            showToast(
                "Nome deve possuir pelo menos 3 caracteres",
                "warning"
            );
            return;
        }

        const email = (form.email ?? "").trim();
        
        if (
            email.length > 0 &&
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
        ) {
            showToast("Email inválido", "warning");
            return;
        }

        if (!validatePhone(form.telefone)) {
            showToast("Telefone inválido", "warning");
            return;
        }

        const payload: UpdateLeadDto = {
            ...form,
            nome: form.nome.trim(),
            email,
        };

        const saved = await onSave(lead.id, payload);

        if (!saved) return;

        showToast("Lead alterado com sucesso", "success");
        onClose();
    }

    if (!open || !lead) return null;

    const inputClass = `
        w-full min-w-0 rounded-lg
        border border-slate-300 bg-white
        px-3.5 py-2.5 text-sm text-slate-800
        placeholder:text-slate-400
        outline-none transition-colors
        hover:border-slate-400
        focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10
        disabled:cursor-not-allowed disabled:bg-slate-50
    `;

    const labelClass = "text-sm font-medium text-slate-700";

    return (
        <div className="
            fixed inset-0 z-50
            flex items-center justify-center
            overflow-y-auto p-3
            bg-black/40 backdrop-blur-sm
            sm:p-5
        ">
            {/* BACKDROP */}
            <div
                className="absolute inset-0"
                onClick={handleClose}
            />

            {/* MODAL */}
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="edit-lead-title"
                className="
                    relative z-10 flex w-full max-w-lg
                    max-h-[calc(100dvh-24px)]
                    flex-col overflow-hidden
                    rounded-xl bg-white shadow-2xl
                    sm:max-h-[calc(100dvh-40px)]
                    sm:rounded-2xl
                    animate-fadeIn
                "
            >
                {/* CABEÇALHO */}
                <header className="
                    shrink-0 border-b border-slate-100
                    px-4 py-4
                    sm:px-6 sm:py-5
                ">
                    <h2
                        id="edit-lead-title"
                        className="text-lg font-semibold text-slate-900 sm:text-xl"
                    >
                        Editar Lead
                    </h2>

                    <p className="mt-1 text-xs text-slate-500 sm:text-sm">
                        Atualize as informações deste contato.
                    </p>
                </header>

                {/* FORMULÁRIO */}
                <div className="
                    min-h-0 flex-1 overflow-y-auto
                    px-4 py-4
                    sm:px-6
                ">
                    <form
                        id="edit-lead-form"
                        onSubmit={handleSubmit}
                        className="flex flex-col gap-4"
                    >
                        {/* NOME */}
                        <div className="flex flex-col gap-1.5">
                            <label
                                htmlFor="edit-lead-name"
                                className={labelClass}
                            >
                                Nome completo
                            </label>

                            <input
                                id="edit-lead-name"
                                type="text"
                                value={form.nome}
                                onChange={(e) =>
                                    setForm({
                                        ...form,
                                        nome: e.target.value
                                    })
                                }
                                disabled={loading}
                                required
                                className={inputClass}
                                placeholder="Nome do lead"
                            />
                        </div>

                        {/* EMAIL E TELEFONE */}
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <div className="flex flex-col gap-1.5">
                                <label
                                    htmlFor="edit-lead-email"
                                    className={labelClass}
                                >
                                    Email
                                </label>

                                <input
                                    id="edit-lead-email"
                                    type="email"
                                    value={form.email}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            email: e.target.value
                                        })
                                    }
                                    disabled={loading}
                                    className={inputClass}
                                    placeholder="email@exemplo.com"
                                />
                            </div>

                            <Can permission={PermissionName.LEAD_EDIT_PHONE}>
                                <div className="flex flex-col gap-1.5">
                                    <label
                                        htmlFor="edit-lead-phone"
                                        className={labelClass}
                                    >
                                        Telefone
                                    </label>

                                    <input
                                        id="edit-lead-phone"
                                        type="tel"
                                        value={form.telefone}
                                        onChange={(e) =>
                                            setForm({
                                                ...form,
                                                telefone: formatPhone(e.target.value)
                                            })
                                        }
                                        disabled={loading}
                                        required
                                        className={inputClass}
                                        placeholder="(00) 00000-0000"
                                    />
                                </div>
                            </Can>
                        </div>

                        {/* STATUS */}
                        <div className="flex flex-col gap-1.5">
                            <label
                                htmlFor="edit-lead-status"
                                className={labelClass}
                            >
                                Status do Lead
                            </label>

                            <select
                                id="edit-lead-status"
                                value={form.status}
                                onChange={(e) =>
                                    setForm({
                                        ...form,
                                        status: e.target.value as LeadStatus
                                    })
                                }
                                disabled={loading}
                                className={inputClass}
                            >
                                {Object.values(LeadStatus).map((status) => (
                                    <option key={status} value={status}>
                                        {status}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </form>
                </div>

                {/* AÇÕES */}
                <footer className="
                    flex shrink-0 flex-col-reverse gap-2
                    border-t border-slate-100 bg-white
                    px-4 py-4
                    sm:flex-row sm:justify-end sm:px-6
                ">
                    <button
                        type="button"
                        onClick={handleClose}
                        disabled={loading}
                        className="
                            w-full rounded-lg border border-slate-300
                            px-5 py-2.5 text-sm font-medium text-slate-700
                            transition-colors hover:bg-slate-50
                            disabled:cursor-not-allowed disabled:opacity-50
                            sm:w-auto
                        "
                    >
                        Cancelar
                    </button>

                    <button
                        type="submit"
                        form="edit-lead-form"
                        disabled={loading}
                        className="
                            w-full rounded-lg bg-black px-6 py-2.5
                            text-sm font-medium text-white
                            transition-colors hover:bg-slate-800
                            disabled:cursor-not-allowed disabled:opacity-50
                            sm:w-auto
                        "
                    >
                        {loading ? "Salvando..." : "Salvar alterações"}
                    </button>
                </footer>
            </div>
        </div>
    );
}
