import { useCallback, useRef, useState } from "react";

import { useFollowUp } from "@/app/providers/FollowUp/FollowUpProvider";

import type { FollowUp } from "@/shared/types/followUpTypes";

import type {
    FollowModalMode,
    FollowModalData
} from "../components/followBoard/followModal/FollowModal";
import { useLeadNotes } from "@/app/providers/LeadNote/LeadNoteProvider";
import { useLeads } from "@/app/providers/Lead/LeadProvider";
import { LeadStatus } from "@/shared/types/LeadType";
import { useToast } from "@/app/providers/Toast/ToastProvider";

interface ActiveFollowModal {
    followUp: FollowUp;
    mode: FollowModalMode;
}

interface UseFollowModalProps {
    onSuccess?: () => Promise<void> | void;
}

export function useFollowModal({
    onSuccess
}: UseFollowModalProps = {}) {

    const {
        scheduleNext,
        reschedule,
        cancel
    } = useFollowUp();

    const { createNewLeadNote } = useLeadNotes();

    const { patchLeadStatus } = useLeads();

    const [activeModal, setActiveModal] =
        useState<ActiveFollowModal | null>(null);

    const [modalLoading, setModalLoading] = useState(false);
    const submittingRef = useRef(false);

    const { showToast } = useToast();
    // ABERTURA DOS MODAIS

    const handleOpenNextFollowUp = useCallback(
        (followUp: FollowUp) => {

            setActiveModal({
                followUp,
                mode: "next"
            });

        },
        []
    );

    const handleOpenReschedule = useCallback(
        (followUp: FollowUp) => {

            setActiveModal({
                followUp,
                mode: "reschedule"
            });

        },
        []
    );

    const handleOpenCancel = useCallback(
        (followUp: FollowUp) => {

            setActiveModal({
                followUp,
                mode: "cancel"
            });

        },
        []
    );

    const handleCancel = useCallback(
        async (followUp: FollowUp, observacao: string) => {

            const leadId = followUp.lead.Id;

            await cancel(leadId);

            await createNewLeadNote({
                leadId,
                note: observacao.trim() || "Lead cancelado"
            });

            await patchLeadStatus(
                leadId,
                LeadStatus.ENCERRADO
            );

        },
        [
            cancel,
            createNewLeadNote,
            patchLeadStatus
        ]
    );

    // FECHAMENTO

    const handleCloseModal = useCallback(() => {
        if (modalLoading) return;

        setActiveModal(null);
    }, [modalLoading]);

    // CONFIRMAÇÃO

    const handleConfirmModal = useCallback(
        async (data: FollowModalData) => {

            if (
                !activeModal ||
                submittingRef.current
            ) return;

            submittingRef.current = true;
            setModalLoading(true);

            const { followUp, mode } = activeModal;

            try {
                switch (mode) {

                    case "next": {
                        await scheduleNext(followUp.id, {
                            antigoId: followUp.id,
                            observacao: data.observacao
                        });

                        showToast("Follow Up concluído", "success");
                        break;
                    }

                    case "reschedule": {
                        if (!data.proximoContato) {
                            throw new Error(
                                "Informe a nova data do contato."
                            );
                        }

                        await reschedule({
                            id: followUp.id,
                            proximoContato: data.proximoContato,
                            observacao: data.observacao?.trim() || null
                        });

                        showToast("Follow Up reagendado com sucesso", "success");
                        break;
                    }

                    case "cancel": {
                        await handleCancel(followUp, data.observacao);

                        showToast("Follow Up cancelado com sucesso", "success");
                        break;
                    }
                }

                setActiveModal(null);

                await onSuccess?.();

            } finally {
                submittingRef.current = false;
                setModalLoading(false);
            }
        },
        [
            activeModal,
            scheduleNext,
            reschedule,
            handleCancel,
            onSuccess,
            showToast
        ]
    );

    return {

        activeModal,
        modalLoading,

        handleOpenNextFollowUp,
        handleOpenReschedule,
        handleOpenCancel,

        handleCloseModal,
        handleConfirmModal

    };
}