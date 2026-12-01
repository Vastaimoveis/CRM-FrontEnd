
import { memo } from "react";

interface LeadsPaginationProps {
    currentPage: number;
    totalPages: number;
    onPrev: () => void;
    onNext: () => void;
}

function LeadsPagination({
    currentPage,
    totalPages,
    onPrev,
    onNext,
}: LeadsPaginationProps) {
    if (totalPages <= 1) return null;

    return (
        <div className="
            mt-5 flex flex-wrap items-center
            justify-center gap-2
            sm:justify-end
        ">
            <button
                disabled={currentPage === 1}
                onClick={onPrev}
                className="
                    rounded-lg border px-3 py-2 text-sm
                    transition hover:bg-slate-50
                    disabled:cursor-not-allowed disabled:opacity-40
                "
            >
                Anterior
            </button>

            <span className="px-2 text-sm text-slate-600">
                Página {currentPage} de {totalPages}
            </span>

            <button
                disabled={currentPage === totalPages}
                onClick={onNext}
                className="
                    rounded-lg border px-3 py-2 text-sm
                    transition hover:bg-slate-50
                    disabled:cursor-not-allowed disabled:opacity-40
                "
            >
                Próxima
            </button>
        </div>
    );
}

export default memo(LeadsPagination);
