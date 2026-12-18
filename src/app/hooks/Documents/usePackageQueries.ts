
import { useCallback } from "react";

import { useAuth } from "@/app/providers/Auth/AuthProvider";

import {
    getAllLeadPackages,
    getLeadPackageById,
    getLeadPackageByLead,
} from "@/services/document/documentService";

export function usePackageQueries() {
    const { requestUser } = useAuth();

    const runFetchPackages = useCallback(async () => {
        if (!requestUser) return [];

        return getAllLeadPackages();
    }, [requestUser]);

    const runFetchPackageByLead = useCallback(
        async (leadId: string) => {
            if (!requestUser) return null;

            return getLeadPackageByLead(leadId);
        },
        [requestUser]
    );

    const runFetchPackageById = useCallback(
        async (packageId: string) => {
            if (!requestUser) return null;

            return getLeadPackageById(packageId);
        },
        [requestUser]
    );

    return {
        runFetchPackages,
        runFetchPackageByLead,
        runFetchPackageById,
    };
}
