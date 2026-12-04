
import { DayPicker } from "react-day-picker";
import { ptBR } from "date-fns/locale";
import { format, startOfDay, addDays } from "date-fns";
import { CalendarDays, ChevronDown } from "lucide-react";

interface Props {
    date?: Date;
    onSelect: (date?: Date) => void;
    disabled?: boolean;
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

interface CalendarProps {
    date?: Date;
    onSelect: (date?: Date) => void;
    onClose: () => void;
}

export default function FollowUpDatePicker({
    date,
    disabled = false,
    open,
    onOpenChange
}: Props) {
    return (
        <button
            type="button"
            disabled={disabled}
            onClick={() => onOpenChange(!open)}
            className="
                flex w-full items-center justify-between
                rounded-lg border border-slate-200
                bg-white px-4 py-3 text-sm
                text-slate-700 transition
                hover:bg-slate-50
                disabled:cursor-not-allowed disabled:opacity-50
            "
        >
            <span className="flex items-center gap-2">
                <CalendarDays size={18} className="text-sky-600" />

                {date
                    ? format(date, "dd/MM/yyyy")
                    : "Selecionar data"}
            </span>

            <ChevronDown
                size={16}
                className={`transition-transform ${open ? "rotate-180" : ""}`}
            />
        </button>
    );
}

export function FollowUpCalendar({
    date,
    onSelect,
    onClose
}: CalendarProps) {
    function handleSelect(selectedDate?: Date) {
        onSelect(selectedDate);
        onClose();
    }

    return (
        <div className="
            absolute inset-0 z-20
            flex items-center justify-center
            p-4
        ">
            {/* Clique fora do calendário */}
            <button
                type="button"
                aria-label="Fechar calendário"
                onClick={onClose}
                className="absolute inset-0 cursor-default bg-transparent"
            />

            {/* Calendário */}
            <div className="
                relative z-10
                rounded-xl border border-slate-200
                bg-white p-4 shadow-2xl
            ">
                <DayPicker
                    mode="single"
                    selected={date}
                    onSelect={handleSelect}
                    locale={ptBR}
                    disabled={{
                        before: addDays(startOfDay(new Date()), 1)
                    }}
                />
            </div>
        </div>
    );
}
