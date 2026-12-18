
import { useNotification } from "@/app/providers/Notification/NotificationProvider";
import { useToast } from "@/app/providers/Toast/ToastProvider";
import { useRef, useState } from "react";

export function useLeadReminder() {
    const [openReminder, setOpenReminder] = useState(false);
    const [savingReminder, setSavingReminder] = useState(false);

    const savingRef = useRef(false);

    const {
        handleCreateNotification: createRemind,
        dateReminder,
        setDateReminder
    } = useNotification();

    const { showToast } = useToast();

    function reset() {
        setOpenReminder(false);
        setDateReminder(new Date());
    }

    function onSelect(date?: Date) {
        if (savingRef.current) return;

        setDateReminder(date ?? new Date());
    }

    function onCancel() {
        if (savingRef.current) return;

        reset();
    }

    async function onSave(leadId: string): Promise<boolean> {
        // Impede chamadas simultâneas.
        if (savingRef.current) return false;

        if (!dateReminder) {
            showToast("Selecione uma data para o lembrete", "warning");
            return false;
        }

        savingRef.current = true;
        setSavingReminder(true);

        try {
            await createRemind(leadId);

            showToast("Lembrete criado com sucesso", "success");

            reset();

            return true;
        } catch (error) {
            console.error("Erro ao criar lembrete:", error);

            showToast("Erro ao criar lembrete", "error");

            return false;
        } finally {
            savingRef.current = false;
            setSavingReminder(false);
        }
    }

    return {
        openReminder,
        setOpenReminder,
        dateReminder,
        savingReminder,
        onSelect,
        onCancel,
        onSave,
    };
}
