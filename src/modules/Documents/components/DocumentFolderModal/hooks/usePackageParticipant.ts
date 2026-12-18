
import { useEffect, useState } from "react";

import { getPackageParticipants } from "@/services/document/documentService";

import type {
    LeadPackageParticipantResponse,
    LeadPackageResponse,
} from "@/services/document/Type/documentTypes";

export function usePackageParticipant(
    open: boolean,
    folder: LeadPackageResponse | null
) {
    const [participants, setParticipants] = useState<
        LeadPackageParticipantResponse[]
    >([]);

    const [loadingParticipants, setLoadingParticipants] = useState(false);

    const [selectedParticipant, setSelectedParticipant] =
        useState<string | null>(null);

    useEffect(() => {
        if (!open || !folder) {
            setParticipants([]);
            setSelectedParticipant(null);
            setLoadingParticipants(false);
            return;
        }

        let active = true;

        const fetchParticipants = async () => {
            setLoadingParticipants(true);

            try {
                const response = await getPackageParticipants(folder.id);

                if (!active) return;

                setParticipants(response);

                const principal = response.find(
                    (participant) => participant.tipo === "PRINCIPAL"
                );

                setSelectedParticipant(
                    principal?.id ?? response[0]?.id ?? null
                );
            } catch (error) {
                console.error("Erro ao carregar participantes:", error);

                if (active) {
                    setParticipants([]);
                    setSelectedParticipant(null);
                }
            } finally {
                if (active) {
                    setLoadingParticipants(false);
                }
            }
        };

        fetchParticipants();

        return () => {
            active = false;
        };
    }, [open, folder?.id]);

    return {
        participants,
        setParticipants,
        loadingParticipants,
        selectedParticipant,
        setSelectedParticipant,
    };
}
