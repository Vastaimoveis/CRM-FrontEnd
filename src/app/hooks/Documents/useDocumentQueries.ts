
import { useAuth } from "@/app/providers/Auth/AuthProvider";
import { getPackageDocuments } from "@/services/document/documentService";
import { useCallback } from "react";

export function useDocumentsQueries() {
    const { requestUser } = useAuth();

    const runFetchDocuments = useCallback(
        async (packageId: string) => {
            if (!requestUser) return null;

            return getPackageDocuments(packageId);
        },
        [requestUser]
    );

    return {
        runFetchDocuments,
    };
}
