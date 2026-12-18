
import { useCallback } from "react";



import useRequestLock from "@/shared/utils/useRequestLock";
import { deletePackageDocument, generateDocumentDownloadUrl, uploadPackageDocument } from "@/services/document/documentService";
import type { TipoDocumento } from "@/services/document/Type/documentTypes";

export function useDocumentsMutations() {

    const runLockUpload = useRequestLock();
    const runLockDelete = useRequestLock();

    const runUploadDocument = useCallback(
        async (
            packageId: string,
            participantId: string,
            file: File,
            tipoDocumento: TipoDocumento
        ) => {
            return runLockUpload(() =>
                uploadPackageDocument(
                    packageId,
                    participantId,
                    file,
                    tipoDocumento
                )
            );
        },
        [runLockUpload]
    );

    const runGenerateDownloadUrl = useCallback(
        async (packageId: string, documentId: string) => {

            return generateDocumentDownloadUrl(
                packageId,
                documentId
            );

        },
        []
    );

    const runDeleteDocument = useCallback(
        async (packageId: string, documentId: string) => {

            return runLockDelete(async () => {

                await deletePackageDocument(
                    packageId,
                    documentId
                );

            });

        },
        [runLockDelete]
    );

    return {
        runUploadDocument,
        runGenerateDownloadUrl,
        runDeleteDocument,
    };
}
