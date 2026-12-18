
import { DayPicker } from "react-day-picker";
import { ptBR } from "date-fns/locale";

type Props = {
    leadId: string;
    open: boolean;
    date?: Date;
    saving: boolean;
    onSelect: (date?: Date) => void;
    onCancel: () => void;
    onSave: (leadId: string) => Promise<boolean>;
};

export function LeadsReminderPicker({
    leadId,
    open,
    date,
    saving,
    onSelect,
    onCancel,
    onSave,
}: Props) {
    if (!open) return null;

    return (
        <div className="absolute z-50 bg-white border rounded-lg shadow-lg p-4 right-0 top-0">
            <DayPicker
                mode="single"
                selected={date}
                onSelect={onSelect}
                locale={ptBR}
                disabled={saving}
            />

            <div className="flex justify-between mt-3">
                <button
                    type="button"
                    onClick={onCancel}
                    disabled={saving}
                    className="px-3 py-1 border rounded disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    Cancelar
                </button>

                <button
                    type="button"
                    onClick={() => void onSave(leadId)}
                    disabled={saving || !date}
                    className="px-3 py-1 bg-green-600 text-white rounded disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {saving ? "Criando..." : "Salvar"}
                </button>
            </div>
        </div>
    );
}
