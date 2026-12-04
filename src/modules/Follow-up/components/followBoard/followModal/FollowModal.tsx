
import { useEffect, useRef, useState, type FormEvent } from "react";
import { AlertTriangle, History, X } from "lucide-react";

import type { FollowUp } from "@/shared/types/followUpTypes";
import FollowHistoryModal from "../FollowHistoryModal/FollowHistoryModal";

import {
    parseISO,
    startOfDay,
    format,
    isValid,
    isAfter
} from "date-fns";

import FollowUpDatePicker, {
    FollowUpCalendar
} from "../../FollowDatePicker/FollowDatePicker";

export type FollowModalMode =
    | "next"
    | "reschedule"
    | "cancel";

export interface FollowModalData {
    antigoId: string;
    observacao: string;
    proximoContato?: string;
}

interface Props {
    followUp: FollowUp | null;
    mode: FollowModalMode;
    loading: boolean;
    onClose: () => void;
    onConfirm: (data: FollowModalData) => Promise<void>;
}

const modalConfig = {
    next: {
        title: "Agendar próximo Follow-up",
        description: "Registre a observação do contato realizado.",
        confirm: "Agendar Follow-up",
        loading: "Agendando..."
    },
    reschedule: {
        title: "Reagendar Follow-up",
        description: "Defina uma nova data para entrar em contato.",
        confirm: "Confirmar reagendamento",
        loading: "Reagendando..."
    },
    cancel: {
        title: "Cancelar Follow-up",
        description: "Confirme o cancelamento deste contato.",
        confirm: "Confirmar cancelamento",
        loading: "Cancelando..."
    }
} satisfies Record<
    FollowModalMode,
    {
        title: string;
        description: string;
        confirm: string;
        loading: string;
    }
>;

export default function FollowModal({
    followUp,
    mode,
    loading,
    onClose,
    onConfirm
}: Props) {

    const [calendarOpen, setCalendarOpen] = useState(false);
    const [observacao, setObservacao] = useState("");
    const [proximoContato, setProximoContato] = useState("");
    const [error, setError] = useState<string | null>(null);
    const [historyOpen, setHistoryOpen] = useState(false);
    const submittingRef = useRef(false);
    const config = modalConfig[mode];

    useEffect(() => {
        setObservacao("");
        setProximoContato("");
        setError(null);
        setCalendarOpen(false);
    }, [followUp?.id, mode]);

    useEffect(() => {
        if (!followUp) return;

        function handleEscape(event: KeyboardEvent) {
            if (event.key !== "Escape" || loading) return;

            if (calendarOpen) {
                setCalendarOpen(false);
            } else if (historyOpen) {
                setHistoryOpen(false);
            } else {
                onClose();
            }
        }

        document.addEventListener("keydown", handleEscape);

        return () => {
            document.removeEventListener("keydown", handleEscape);
        };
    }, [followUp, loading, historyOpen, calendarOpen, onClose]);

    if (!followUp) return null;

    async function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();

        if (!followUp || loading || submittingRef.current) return;

        const texto = observacao.trim();

        if (texto.length < 5) {
            setError("Digite no mínimo 5 caracteres na observação.");
            return;
        }

        if (mode === "reschedule") {
            if (!proximoContato) {
                setError("Informe a nova data do contato.");
                return;
            }

            const selectedDate = parseISO(proximoContato);

            if (
                !isValid(selectedDate) ||
                !isAfter(
                    startOfDay(selectedDate),
                    startOfDay(new Date())
                )
            ) {
                setError("Selecione uma data futura.");
                return;
            }
        }

        setError(null);
        submittingRef.current = true;

        try {
            await onConfirm({
                antigoId: followUp.id,
                observacao: texto,
                ...(mode === "reschedule" ? { proximoContato } : {})
            });

        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Não foi possível concluir a operação."
            );

        } finally {
            // Libera o botão após sucesso ou falha.
            submittingRef.current = false;
        }
    }

    return (
        <div className="fixed inset-0 z-100 bg-black/50">

            {/* MODAL PRINCIPAL */}
            <div className="
                relative z-10
                flex min-h-full
                items-center justify-center
            ">

                <div className="
    modal-content
    relative
    w-full
    max-w-xl
    overflow-hidden
    rounded-xl
    bg-white
    shadow-2xl
">

                    {/* CABEÇALHO */}
                    <div className="
                        flex shrink-0 items-start justify-between
                        border-b border-slate-200 p-5
                    ">
                        <div>
                            <h2
                                id="follow-modal-title"
                                className="text-lg font-semibold text-slate-900"
                            >
                                {config.title}
                            </h2>

                            <h3 className="mt-1 text-base text-slate-700">
                                {followUp.lead.nome}
                            </h3>

                            <p className="mt-2 text-sm text-slate-500">
                                {config.description}
                            </p>
                        </div>

                        <div className="flex shrink-0 items-center gap-2">

                            <button
                                type="button"
                                onClick={() => setHistoryOpen(prev => !prev)}
                                className="
                                    inline-flex items-center gap-2
                                    rounded-lg border border-slate-200
                                    px-3 py-2 text-xs font-medium
                                    text-slate-600 transition
                                    hover:bg-slate-50
                                "
                            >
                                <History size={16} />
                                {historyOpen
                                    ? "Ocultar histórico"
                                    : "Ver histórico"}
                            </button>

                            <button
                                type="button"
                                onClick={onClose}
                                disabled={loading}
                                aria-label="Fechar modal"
                                className="
                                    rounded-lg p-2 text-slate-500
                                    transition hover:bg-slate-100
                                    disabled:opacity-50
                                "
                            >
                                <X size={20} />
                            </button>

                        </div>
                    </div>

                    {/* FORMULÁRIO */}
                    <form
                        onSubmit={handleSubmit}
                        className="
                            flex min-h-0 flex-1 flex-col
                            gap-5 overflow-y-auto p-5
                        "
                    >

                        {/* AVISO DE CANCELAMENTO */}
                        {mode === "cancel" && (
                            <div className="
                                flex items-start gap-3
                                rounded-lg border border-red-200
                                bg-red-50 p-4 text-sm text-red-700
                            ">
                                <AlertTriangle
                                    size={19}
                                    className="mt-0.5 shrink-0"
                                />

                                <p>
                                    Você está prestes a cancelar este Follow-up.
                                    Confirme a operação informando o motivo abaixo.
                                </p>
                            </div>
                        )}

                        {/* DATA DO REAGENDAMENTO */}
                        {mode === "reschedule" && (
                            <div>
                                <label className="
                                    mb-2 block text-sm font-medium text-slate-700
                                ">
                                    Nova data do contato *
                                </label>

                                <FollowUpDatePicker
                                    date={
                                        proximoContato
                                            ? parseISO(proximoContato)
                                            : undefined
                                    }
                                    onSelect={(date) => {
                                        setProximoContato(
                                            date
                                                ? format(date, "yyyy-MM-dd")
                                                : ""
                                        );

                                        setError(null);
                                    }}
                                    disabled={loading}
                                    open={calendarOpen}
                                    onOpenChange={setCalendarOpen}
                                />

                                {proximoContato && (
                                    <p className="mt-2 text-xs text-slate-500">
                                        Data selecionada: {
                                            format(
                                                parseISO(proximoContato),
                                                "dd/MM/yyyy"
                                            )
                                        }
                                    </p>
                                )}
                            </div>
                        )}

                        {/* OBSERVAÇÃO */}
                        <div>
                            <label
                                htmlFor="follow-observation"
                                className="
                                    mb-2 block text-sm font-medium text-slate-700
                                "
                            >
                                {mode === "cancel"
                                    ? "Motivo do cancelamento *"
                                    : "Observação *"}
                            </label>

                            <textarea
                                id="follow-observation"
                                required
                                minLength={5}
                                rows={4}
                                value={observacao}
                                onChange={e => setObservacao(e.target.value)}
                                disabled={loading}
                                placeholder={
                                    mode === "cancel"
                                        ? "Informe o motivo do cancelamento..."
                                        : mode === "reschedule"
                                            ? "Informe o motivo do reagendamento..."
                                            : "Descreva o contato realizado..."
                                }
                                className="
                                    w-full resize-none rounded-lg
                                    border border-slate-200 p-3
                                    text-sm outline-none
                                    focus:border-sky-500
                                "
                            />
                        </div>

                        {/* ERRO */}
                        {error && (
                            <p role="alert" className="text-sm text-red-600">
                                {error}
                            </p>
                        )}

                        {/* RODAPÉ */}
                        <div className="
                            mt-auto flex shrink-0 justify-end gap-3
                            border-t border-slate-100 pt-5
                        ">
                            <button
                                type="button"
                                onClick={onClose}
                                disabled={loading}
                                className="
                                    rounded-lg border border-slate-200
                                    px-4 py-2.5 text-sm text-slate-600
                                    transition hover:bg-slate-50
                                "
                            >
                                Voltar
                            </button>

                            <button
                                type="submit"
                                disabled={loading || submittingRef.current}
                                className={`
                                    rounded-lg px-4 py-2.5
                                    text-sm font-medium text-white
                                    disabled:cursor-not-allowed
                                    disabled:opacity-50
                                    ${mode === "cancel"
                                        ? "bg-red-600 hover:bg-red-700"
                                        : "bg-sky-600 hover:bg-sky-700"}
                                `}
                            >
                                {loading
                                    ? config.loading
                                    : config.confirm}
                            </button>
                        </div>

                    </form>
                </div>

                {/* HISTÓRICO AO LADO */}
                {historyOpen && (
                    <div className="
                        w-full min-w-0
                        max-h-[calc(100dvh-24px)]
                        overflow-hidden
                        rounded-xl bg-white shadow-xl
                        lg:w-95 lg:flex-none
                    ">
                        <FollowHistoryModal
                            leadId={followUp.lead.Id}
                            open={historyOpen}
                            onClose={() => setHistoryOpen(false)}
                        />
                    </div>
                )}

            </div>

            {/* CALENDÁRIO EM CAMADA INDEPENDENTE */}
            {calendarOpen && mode === "reschedule" && (
                <FollowUpCalendar
                    date={
                        proximoContato
                            ? parseISO(proximoContato)
                            : undefined
                    }
                    onSelect={(date) => {
                        setProximoContato(
                            date
                                ? format(date, "yyyy-MM-dd")
                                : ""
                        );

                        setError(null);
                    }}
                    onClose={() => setCalendarOpen(false)}
                />
            )}

        </div>
    );
}
