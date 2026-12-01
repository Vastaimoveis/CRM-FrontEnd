
import { useEffect, useMemo, useState } from "react";
import { X, History, ChevronLeft, ChevronRight } from "lucide-react";

import { useFollowUp } from "@/app/providers/FollowUp/FollowUpProvider";

import {
    FollowUpStatus,
    type FollowUp
} from "@/shared/types/followUpTypes";

interface Props {
    leadId: string;
    open: boolean;
    onClose: () => void;
}

const PAGE_SIZE = 8;

const STATUS_CONFIG: Record<FollowUpStatus, {
    label: string;
    color: string;
}> = {
    [FollowUpStatus.ATRASADO]: {
        label: "Atrasado",
        color: "bg-red-100 text-red-700"
    },
    [FollowUpStatus.PENDENTE]: {
        label: "Pendente",
        color: "bg-amber-100 text-amber-700"
    },
    [FollowUpStatus.CONCLUIDO]: {
        label: "Concluído",
        color: "bg-emerald-100 text-emerald-700"
    },
    [FollowUpStatus.REAGENDADO]: {
        label: "Reagendado",
        color: "bg-blue-100 text-blue-700"
    },
    [FollowUpStatus.CANCELADO]: {
        label: "Cancelado",
        color: "bg-slate-100 text-slate-700"
    }
};

function getFollowUpDate(followUp: FollowUp): string {
    return (
        followUp.ultimoContato ??
        followUp.concluidoEm ??
        followUp.encerradoEm ??
        followUp.createdAt
    );
}

function formatDate(date: string): string {
    return new Date(date).toLocaleDateString("pt-BR", {
        day: "2-digit",
        month: "long",
        year: "numeric"
    });
}

function groupFollowUpsByDate(followUps: FollowUp[]) {
    const groups = new Map<string, FollowUp[]>();

    const orderedFollowUps = [...followUps].sort(
        (a, b) =>
            new Date(getFollowUpDate(b)).getTime() -
            new Date(getFollowUpDate(a)).getTime()
    );

    orderedFollowUps.forEach(followUp => {
        const date = getFollowUpDate(followUp);
        const key = new Date(date).toLocaleDateString("pt-BR");

        const current = groups.get(key) ?? [];

        current.push(followUp);

        groups.set(key, current);
    });

    return Array.from(groups.entries());
}

export default function FollowHistoryModal({
    leadId,
    open,
    onClose
}: Props) {

    const { fetchLeadHistory } = useFollowUp();

    const [history, setHistory] = useState<FollowUp[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const [page, setPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const [totalElements, setTotalElements] = useState(0);

    useEffect(() => {
        if (!open || !leadId) return;

        let active = true;

        async function loadHistory() {
            setLoading(true);
            setError(null);

            try {
                const response = await fetchLeadHistory(
                    leadId,
                    page,
                    PAGE_SIZE
                );

                if (!active) return;

                setHistory(response.content);
                setTotalPages(response.totalPages);
                setTotalElements(response.totalElements);

            } catch {
                if (!active) return;

                setHistory([]);
                setError("Não foi possível carregar o histórico.");

            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        }

        void loadHistory();

        return () => {
            active = false;
        };

    }, [open, leadId, page, fetchLeadHistory]);

    const groupedHistory = useMemo(
        () => groupFollowUpsByDate(history),
        [history]
    );

    useEffect(() => {
        if (!open) {
            setPage(0);
            setHistory([]);
            setError(null);
        }
    }, [open]);

    if (!open) return null;

    return (
        <section
    aria-labelledby="follow-history-title"
    className="
        flex h-full w-full min-w-0
        max-h-[calc(100dvh-24px)]
        flex-col overflow-hidden
        rounded-xl border border-slate-200
        bg-white shadow-xl
    "
>

            {/* CABEÇALHO */}

            <header className="
                flex shrink-0 items-center justify-between
                border-b border-slate-200 p-5
            ">
                <div className="flex items-center gap-3">
                    <div className="
                        flex h-10 w-10 items-center justify-center
                        rounded-lg bg-slate-100 text-slate-700
                    ">
                        <History size={20} />
                    </div>

                    <div>
                        <h2
                            id="follow-history-title"
                            className="font-semibold text-slate-900"
                        >
                            Histórico de Follow-ups
                        </h2>

                        <p className="text-xs text-slate-500">
                            {totalElements} registro(s)
                        </p>
                    </div>
                </div>

                <button
                    type="button"
                    onClick={onClose}
                    aria-label="Fechar histórico"
                    className="
                        rounded-lg p-2 text-slate-400
                        transition hover:bg-slate-100
                        hover:text-slate-700
                    "
                >
                    <X size={20} />
                </button>
            </header>

            {/* CONTEÚDO */}

            <div className="
                min-h-0 flex-1 overflow-y-auto
                space-y-5 p-5
            ">

                {loading ? (
                    <div className="flex flex-col items-center gap-3 py-12">
                        <div className="
                            h-7 w-7 animate-spin rounded-full
                            border-2 border-slate-200
                            border-t-slate-700"
                        />

                        
                        <p className="text-sm text-slate-500">
                            Carregando histórico...
                        </p>
                    </div>

                ) : error ? (
                    <div className="
                        rounded-lg border border-red-200
                        bg-red-50 p-4 text-center
                        text-sm text-red-600
                    ">
                        {error}
                    </div>

                ) : !history.length ? (
                    <div className="py-12 text-center">
                        <History
                            size={30}
                            className="mx-auto mb-3 text-slate-300"
                        />

                        <p className="text-sm text-slate-500">
                            Nenhum Follow-up encontrado.
                        </p>
                    </div>

                ) : (
                    groupedHistory.map(([date, items]) => (
                        <div key={date} className="space-y-3">

                            {/* DATA */}

                            <div className="sticky top-0 z-10 bg-white py-1">
                                <h3 className="
                                    text-xs font-semibold uppercase
                                    tracking-wide text-slate-500
                                ">
                                    {formatDate(getFollowUpDate(items[0]))}
                                </h3>
                            </div>

                            {/* REGISTROS */}

                            {items.map((item) => {
                                const status = STATUS_CONFIG[item.status];

                                return (
                                    <article
                                        key={item.id}
                                        className="
                                            rounded-lg border
                                            border-slate-200
                                            bg-slate-50 p-4
                                        "
                                    >
                                        <div className="
                                            flex flex-wrap
                                            items-center justify-between
                                            gap-2
                                        ">
                                            <span className="
                                                text-sm font-semibold
                                                text-slate-800
                                            ">
                                                Follow-up #{item.followUpAtual}
                                            </span>

                                            <span className={`
                                                rounded-full px-2.5 py-1
                                                text-xs font-medium
                                                ${status.color}
                                            `}>
                                                {status.label}
                                            </span>
                                        </div>

                                        <p className="
                                            mt-3 whitespace-pre-wrap
                                            wrap-break-word text-sm
                                            leading-relaxed text-slate-600
                                        ">
                                            {item.observacao?.trim() ||
                                                "Nenhuma observação registrada."}
                                        </p>

                                        <div className="
                                            mt-3 flex flex-wrap
                                            justify-between gap-2
                                            border-t border-slate-200
                                            pt-2 text-xs text-slate-400
                                        ">
                                            <span>
                                                Contato: {formatDate(getFollowUpDate(item))}
                                            </span>

                                            <span>
                                                Ciclo: {item.followUpAtual}/{item.followUpTotal}
                                            </span>
                                        </div>
                                    </article>
                                );
                            })}
                        </div>
                    ))
                )}
            </div>

            {/* PAGINAÇÃO */}

            {totalPages > 1 && (
                <footer className="
                    flex shrink-0 items-center
                    justify-between gap-3
                    border-t border-slate-200 p-4
                ">
                    <span className="text-xs text-slate-500">
                        Página {page + 1} de {totalPages}
                    </span>

                    <div className="flex gap-2">
                        <button
                            type="button"
                            disabled={page === 0 || loading}
                            onClick={() => setPage(prev => prev - 1)}
                            className="
                                rounded-lg border border-slate-200 p-2
                                text-slate-600 transition
                                hover:bg-slate-50
                                disabled:opacity-40
                            "
                            aria-label="Página anterior"
                        >
                            <ChevronLeft size={18} />
                        </button>

                        <button
                            type="button"
                            disabled={page >= totalPages - 1 || loading}
                            onClick={() => setPage(prev => prev + 1)}
                            className="
                                rounded-lg border border-slate-200 p-2
                                text-slate-600 transition
                                hover:bg-slate-50
                                disabled:opacity-40
                            "
                            aria-label="Próxima página"
                        >
                            <ChevronRight size={18} />
                        </button>
                    </div>
                </footer>
            )}
        </section>
    );
}
