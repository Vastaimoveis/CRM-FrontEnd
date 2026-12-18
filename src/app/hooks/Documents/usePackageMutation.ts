
import { useCallback } from "react";

import useRequestLock from "@/shared/utils/useRequestLock";

import {
    createLeadPackage,
    updateLeadPackage,
    deleteLeadPackage,
} from "@/services/document/documentService";

import type {
    LeadPackageRequest,
} from "@/services/document/Type/documentTypes";

export function usePackageMutations() {
    const runLockCreate = useRequestLock();
    const runLockUpdate = useRequestLock();
    const runLockDelete = useRequestLock();

    const runCreatePackage = useCallback(
        async (request: LeadPackageRequest) => {
            return runLockCreate(() =>
                createLeadPackage(request)
            );
        },
        [runLockCreate]
    );

    const runUpdatePackage = useCallback(
        async (
            packageId: string,
            request: LeadPackageRequest
        ) => {
            return runLockUpdate(() =>
                updateLeadPackage(packageId, request)
            );
        },
        [runLockUpdate]
    );

    const runDeletePackage = useCallback(
        async (packageId: string) => {
            return runLockDelete(() =>
                deleteLeadPackage(packageId)
            );
        },
        [runLockDelete]
    );

    return {
        runCreatePackage,
        runUpdatePackage,
        runDeletePackage,
    };
}
