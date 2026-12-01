
"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { X, Plus, StickyNote, Loader2 } from "lucide-react";

import { useLeadNotes } from "@/app/providers/LeadNote/LeadNoteProvider";
import { useNotesHook } from "../hooks/useLeadsNotes";

import type { LeadNoteRequest } from "@/shared/types/LeadNotesType";
import { useToast } from "@/app/providers/Toast/ToastProvider";

interface LeadsNotesModalProps {
    leadId: string;
    hasNotes: boolean;
}

export default function LeadsNotesModal({
    leadId,
    hasNotes
}: LeadsNotesModalProps) {

    const [isOpen, setIsOpen] = useState(false);
    const [newNote, setNewNote] = useState<LeadNoteRequest | null>(null);
    const [saving, setSaving] = useState(false);

    const { showToast } = useToast();

    const { resetNotes } = useNotesHook(leadId);

    const {
        leadNotes,
        createNewLeadNote: createLeadNote,
        fetchLeadNotesByLead,
        noteLoading
    } = useLeadNotes();

    function resetModal() {
        if (saving) return;

        setNewNote(null);
        resetNotes();
        setIsOpen(false);
    }

    async function handleToggle() {
        if (isOpen) {
            resetModal();
            return;
        }

        setIsOpen(true);
        await fetchLeadNotesByLead(leadId, 0);
    }

    useEffect(() => {
        if (!isOpen) return;

        function handleEscape(e: KeyboardEvent) {
            if (e.key === "Escape" && !saving) {
                resetModal();
            }
        }

        document.addEventListener("keydown", handleEscape);

        return () => {
            document.removeEventListener("keydown", handleEscape);
        };
    }, [isOpen, saving]);

    async function handleAddNote() {
        const noteText = newNote?.note?.trim();

        if (!noteText) {
            showToast("Digite uma anotação antes de salvar", "warning");
            return;
        }

        setSaving(true);

        try {
            const notaDto: LeadNoteRequest = {
                leadId,
                note: noteText
            };

            await createLeadNote(notaDto);

            setNewNote(null);

            await fetchLeadNotesByLead(leadId, 0);

            showToast("Nota criada com sucesso", "success");

        } catch {
            showToast("Não foi possível salvar a anotação", "warning");
        } finally {
            setSaving(false);
        }
    }

    return (
        <td className="relative whitespace-nowrap px-3">

            {/* BOTÃO DE ABERTURA */}
            <button
                type="button"
                onClick={handleToggle}
                className={`
                    inline-flex items-center justify-center gap-2
                    rounded-full px-3 py-2
                    text-xs font-semibold text-white
                    transition-colors
                    hover:opacity-85
                    ${hasNotes ? "bg-green-700" : "bg-black"}
                `}
            >
                <StickyNote size={14} />

                {hasNotes ? "Visualizar notas" : "Adicionar nota"}
            </button>

            {/* MODAL */}
            {isOpen && createPortal(
                <div
                    className="
                        fixed inset-0 z-100
                        flex items-center justify-center
                        overflow-y-auto
                        bg-black/40 backdrop-blur-sm
                        p-3 sm:p-5
                    "
                    onClick={resetModal}
                >
                    <section
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="lead-notes-title"
                        onClick={(e) => e.stopPropagation()}
                        className="
                            flex w-full max-w-lg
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
                            flex shrink-0 items-center justify-between
                            border-b border-slate-100
                            px-4 py-4
                            sm:px-6
                        ">
                            <div>
                                <h2
                                    id="lead-notes-title"
                                    className="text-lg font-semibold text-slate-900"
                                >
                                    Anotações do Lead
                                </h2>

                                <p className="mt-1 text-xs text-slate-500">
                                    Consulte ou adicione informações sobre este contato.
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={resetModal}
                                disabled={saving}
                                className="
                                    rounded-lg p-2 text-slate-400
                                    transition hover:bg-slate-100
                                    hover:text-slate-700
                                    disabled:opacity-50
                                "
                                aria-label="Fechar modal"
                            >
                                <X size={20} />
                            </button>
                        </header>

                        {/* CONTEÚDO */}
                        <div className="
                            min-h-0 flex-1 overflow-y-auto
                            space-y-5 px-4 py-4
                            sm:px-6
                        ">

                            {/* NOVA ANOTAÇÃO */}
                            <div className="space-y-3">
                                <div className="flex items-center gap-2">
                                    <Plus size={17} className="text-slate-600" />

                                    <h3 className="text-sm font-semibold text-slate-800">
                                        Nova anotação
                                    </h3>
                                </div>

                                <textarea
                                    value={newNote?.note ?? ""}
                                    onChange={(e) =>
                                        setNewNote({
                                            leadId,
                                            note: e.target.value
                                        })
                                    }
                                    placeholder="Digite uma anotação..."
                                    rows={4}
                                    disabled={saving}
                                    className="
                                        w-full resize-none rounded-lg
                                        border border-slate-300
                                        bg-white p-3 text-sm
                                        text-slate-800
                                        placeholder:text-slate-400
                                        outline-none transition
                                        focus:border-slate-900
                                        focus:ring-2 focus:ring-slate-900/10
                                        disabled:bg-slate-50
                                    "
                                />

                                <button
                                    type="button"
                                    onClick={handleAddNote}
                                    disabled={saving || !newNote?.note?.trim()}
                                    className="
                                        w-full rounded-lg bg-green-600
                                        px-4 py-2.5 text-sm font-medium
                                        text-white transition
                                        hover:bg-green-700
                                        disabled:cursor-not-allowed
                                        disabled:opacity-50
                                    "
                                >
                                    {saving ? "Salvando..." : "Salvar anotação"}
                                </button>
                            </div>

                            {/* DIVISOR */}
                            <div className="border-t border-slate-100" />

                            {/* HISTÓRICO */}
                            <div className="space-y-3">
                                <div className="flex items-center justify-between">
                                    <h3 className="text-sm font-semibold text-slate-800">
                                        Histórico de anotações
                                    </h3>

                                    <span className="
                                        rounded-full bg-slate-100
                                        px-2.5 py-1 text-xs text-slate-600
                                    ">
                                        {leadNotes.length}
                                    </span>
                                </div>

                                {noteLoading ? (
                                    <div className="
        flex min-h-32 flex-col
        items-center justify-center gap-3
        rounded-lg border border-slate-200
        bg-slate-50
    ">
                                        <Loader2
                                            size={26}
                                            className="animate-spin text-slate-500"
                                        />

                                        <p className="text-sm text-slate-500">
                                            Carregando anotações...
                                        </p>
                                    </div>
                                ) : leadNotes.length ? (
                                    <div className="space-y-3">
                                        {leadNotes.map((note) => (
                                            <article
                                                key={note.id}
                                                className="
                    rounded-lg border
                    border-slate-200
                    bg-slate-50 p-3
                "
                                            >
                                                <p className="
                    whitespace-pre-wrap
                    wrap-break-word text-sm
                    text-slate-700
                ">
                                                    {note.note}
                                                </p>

                                                <div className="
                    mt-3 border-t
                    border-slate-200 pt-2
                ">
                                                    <span className="text-xs text-slate-400">
                                                        {new Date(
                                                            note.createdAt
                                                        ).toLocaleDateString("pt-BR")}
                                                    </span>
                                                </div>
                                            </article>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="
        rounded-lg border border-dashed
        border-slate-300 py-8
        text-center
    ">
                                        <StickyNote
                                            size={24}
                                            className="mx-auto mb-2 text-slate-300"
                                        />

                                        <p className="text-sm text-slate-500">
                                            Nenhuma anotação para este Lead ainda.
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* RODAPÉ */}
                        <footer className="
                            shrink-0 border-t border-slate-100
                            px-4 py-3 sm:px-6
                        ">
                            <button
                                type="button"
                                onClick={resetModal}
                                disabled={saving}
                                className="
                                    w-full rounded-lg border
                                    border-slate-300 px-4 py-2.5
                                    text-sm font-medium text-slate-700
                                    transition hover:bg-slate-50
                                    disabled:opacity-50
                                "
                            >
                                Fechar
                            </button>
                        </footer>

                    </section>
                </div>,
                document.body
            )}
        </td>
    );
}
