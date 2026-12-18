
import {
    createContext,
    useCallback,
    useContext,
    useMemo,
    useRef,
    useState,
    type ReactNode,
} from "react";


import { useToast } from "../Toast/ToastProvider";

import { getApiErrorMessage } from "@/shared/utils/getApiErrorResponse";
import { useDocumentsQueries } from "@/app/hooks/Documents/useDocumentQueries";
import { useDocumentsMutations } from "@/app/hooks/Documents/useDocumentMutations";
import { usePackageQueries } from "@/app/hooks/Documents/usePackageQueries";
import { usePackageMutations } from "@/app/hooks/Documents/usePackageMutation";
import axios from "axios";
import type { LeadDocumentResponse, LeadPackageRequest, LeadPackageResponse, TipoDocumento } from "@/services/document/Type/documentTypes";

export interface DocumentsContextType {
    documents: LeadDocumentResponse[];
    packages: LeadPackageResponse[];
    packagesLoading: boolean;
    packageLoading: boolean;
    packagesError: string | null;
    loading: boolean;
    uploading: boolean;

    clearDocuments: () => void;

    fetchDocuments: (packageId: string) => Promise<void>;

    uploadDocument: (
        packageId: string,
        participantId: string,
        file: File,
        tipoDocumento: TipoDocumento
    ) => Promise<boolean>;

    generateDownloadUrl: (
        packageId: string,
        documentId: string
    ) => Promise<string | null>;

    deleteDocument: (
        packageId: string,
        documentId: string
    ) => Promise<boolean>;

    fetchPackages: () => Promise<void>;

    fetchPackageByLead: (
        leadId: string
    ) => Promise<LeadPackageResponse | null>;

    fetchPackageById: (
        packageId: string
    ) => Promise<LeadPackageResponse | null>;

    createPackage: (
        request: LeadPackageRequest
    ) => Promise<LeadPackageResponse | null>;

    updatePackage: (
        packageId: string,
        request: LeadPackageRequest
    ) => Promise<LeadPackageResponse | null>;

    deletePackage: (
        packageId: string
    ) => Promise<boolean>;
}

const DocumentsContext =
    createContext<DocumentsContextType | null>(null);

export function DocumentsProvider({
    children,
}: {
    children: ReactNode;
}) {
    const {
        runFetchPackages,
        runFetchPackageByLead,
        runFetchPackageById,
    } = usePackageQueries();

    const {
        runCreatePackage,
        runUpdatePackage,
        runDeletePackage,
    } = usePackageMutations();
    const [packages, setPackages] = useState<LeadPackageResponse[]>([]);
    const [packagesLoading, setPackagesLoading] = useState(false);
    const [packageLoading, setPackageLoading] = useState(false);
    const [documents, setDocuments] =
        useState<LeadDocumentResponse[]>([]);
    const [packagesError, setPackagesError] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const [uploading, setUploading] = useState(false);

    const requestId = useRef(0);
    const activePackageId = useRef<string | null>(null);
    const packagesRequestId = useRef(0);
    const packageRequestId = useRef(0);

    const { showToast } = useToast();

    const {
        runFetchDocuments,
    } = useDocumentsQueries();

    const {
        runUploadDocument,
        runGenerateDownloadUrl,
        runDeleteDocument,
    } = useDocumentsMutations();

    // ==========================================
    // TRATAMENTO DE ERROS
    // ==========================================

    const handleError = useCallback(
        (error: unknown) => {
            showToast(
                getApiErrorMessage(error),
                "error"
            );

            console.error(error);
        },
        [showToast]
    );

    // ==========================================
    // BUSCAR DOCUMENTOS
    // ==========================================

    const fetchDocuments = useCallback(
        async (packageId: string): Promise<void> => {

            const currentRequest = ++requestId.current;

            if (activePackageId.current !== packageId) {
                setDocuments([]);
            }

            activePackageId.current = packageId;
            setLoading(true);

            try {
                const response = await runFetchDocuments(packageId);

                if (currentRequest !== requestId.current) return;

                setDocuments(response ?? []);

            } catch (error) {
                if (currentRequest === requestId.current) {
                    handleError(error);
                    setDocuments([]);
                }

            } finally {
                if (currentRequest === requestId.current) {
                    setLoading(false);
                }
            }
        },
        [runFetchDocuments, handleError]
    );

    // ==========================================
    // UPLOAD DE DOCUMENTO
    // ==========================================

    const uploadDocument = useCallback(
        async (
            packageId: string,
            participantId: string,
            file: File,
            tipoDocumento: TipoDocumento
        ): Promise<boolean> => {

            setUploading(true);

            try {
                const uploadedDocument = await runUploadDocument(
                    packageId,
                    participantId,
                    file,
                    tipoDocumento
                );

                if (activePackageId.current === packageId) {
                    setDocuments(prev => [
                        uploadedDocument,
                        ...prev,
                    ]);
                }

                showToast(
                    "Documento enviado com sucesso!",
                    "success"
                );

                return true;

            } catch (error) {
                handleError(error);
                return false;

            } finally {
                setUploading(false);
            }
        },
        [runUploadDocument, handleError, showToast]
    );

    // ==========================================
    // DOWNLOAD
    // ==========================================

    const generateDownloadUrl = useCallback(
        async (
            packageId: string,
            documentId: string
        ): Promise<string | null> => {

            try {

                return await runGenerateDownloadUrl(
                    packageId,
                    documentId
                );

            } catch (error) {

                handleError(error);

                return null;

            }
        },
        [runGenerateDownloadUrl, handleError]
    );

    // ==========================================
    // EXCLUIR DOCUMENTO
    // ==========================================

    const deleteDocument = useCallback(
        async (
            packageId: string,
            documentId: string
        ): Promise<boolean> => {

            try {

                await runDeleteDocument(
                    packageId,
                    documentId
                );

                if (activePackageId.current === packageId) {
                    setDocuments(prev =>
                        prev.filter(document => document.id !== documentId)
                    );
                }

                showToast(
                    "Documento excluído com sucesso!",
                    "success"
                );

                return true;

            } catch (error) {

                handleError(error);

                return false;

            }
        },
        [runDeleteDocument, handleError, showToast]
    );

    const clearDocuments = useCallback(() => {
        requestId.current++;
        activePackageId.current = null;
        setDocuments([]);
        setLoading(false);
    }, []);
    // ==========================================
    // BUSCAR PACOTES
    // ==========================================

    const fetchPackages = useCallback(async (): Promise<void> => {
        const currentRequest = ++packagesRequestId.current;

        setPackagesLoading(true);
        setPackagesError(null);

        try {
            const response = await runFetchPackages();

            if (currentRequest !== packagesRequestId.current) return;

            setPackages(response ?? []);
        } catch (error) {
            if (currentRequest === packagesRequestId.current) {
                handleError(error);
                setPackagesError(
                    "Não foi possível carregar as pastas de documentação."
                );
                setPackages([])
            }
        } finally {
            if (currentRequest === packagesRequestId.current) {
                setPackagesLoading(false);
            }
        }
    }, [runFetchPackages, handleError]);

    // ==========================================
    // BUSCAR PACOTE POR LEAD
    // ==========================================

    const fetchPackageByLead = useCallback(
        async (leadId: string): Promise<LeadPackageResponse | null> => {
            const currentRequest = ++packageRequestId.current;

            setPackageLoading(true);

            try {
                const response = await runFetchPackageByLead(leadId);

                if (currentRequest !== packageRequestId.current) return null;

                return response;
            } catch (error) {
                if (currentRequest === packageRequestId.current) {
                    if (axios.isAxiosError(error) && error.response?.status === 404) {
                        return null;
                    }

                    handleError(error);
                }

                return null;
            } finally {
                if (currentRequest === packageRequestId.current) {
                    setPackageLoading(false);
                }
            }
        },
        [runFetchPackageByLead, handleError]
    );

    // ==========================================
    // BUSCAR PACOTE POR ID
    // ==========================================

    const fetchPackageById = useCallback(
        async (packageId: string): Promise<LeadPackageResponse | null> => {
            const currentRequest = ++packageRequestId.current;

            setPackageLoading(true);

            try {
                const response = await runFetchPackageById(packageId);

                if (currentRequest !== packageRequestId.current) return null;

                return response;
            } catch (error) {
                if (currentRequest === packageRequestId.current) {
                    handleError(error);
                }

                return null;
            } finally {
                if (currentRequest === packageRequestId.current) {
                    setPackageLoading(false);
                }
            }
        },
        [runFetchPackageById, handleError]
    );

    // ==========================================
    // CRIAR PACOTE
    // ==========================================

    const createPackage = useCallback(
        async (request: LeadPackageRequest): Promise<LeadPackageResponse | null> => {
            try {
                const response = await runCreatePackage(request);

                setPackages(prev => [
                    response,
                    ...prev.filter(item => item.id !== response.id),
                ]);

                showToast("Pasta criada com sucesso!", "success");

                return response;
            } catch (error) {
                handleError(error);
                return null;
            }
        },
        [runCreatePackage, handleError, showToast]
    );

    // ==========================================
    // ATUALIZAR PACOTE
    // ==========================================

    const updatePackage = useCallback(
        async (
            packageId: string,
            request: LeadPackageRequest
        ): Promise<LeadPackageResponse | null> => {
            try {
                const response = await runUpdatePackage(packageId, request);

                setPackages(prev => [
                    response,
                    ...prev.filter(item => item.id !== packageId),
                ]);

                showToast("Pasta atualizada com sucesso!", "success");

                return response;
            } catch (error) {
                handleError(error);
                return null;
            }
        },
        [runUpdatePackage, handleError, showToast]
    );

    // ==========================================
    // EXCLUIR PACOTE
    // ==========================================

    const deletePackage = useCallback(
        async (packageId: string): Promise<boolean> => {
            try {
                await runDeletePackage(packageId);

                setPackages(prev =>
                    prev.filter(item => item.id !== packageId)
                );

                showToast("Pasta excluída com sucesso!", "success");

                return true;
            } catch (error) {
                handleError(error);
                return false;
            }
        },
        [runDeletePackage, handleError, showToast]
    );
    // ==========================================
    // CONTEXT VALUE
    // ==========================================

    const value = useMemo<DocumentsContextType>(
        () => ({
            documents,
            loading,
            uploading,

            packages,
            packagesLoading,
            packageLoading,
            packagesError,

            clearDocuments,
            fetchDocuments,
            uploadDocument,
            generateDownloadUrl,
            deleteDocument,

            fetchPackages,
            fetchPackageByLead,
            fetchPackageById,

            createPackage,
            updatePackage,
            deletePackage,
        }),
        [
            documents,
            loading,
            uploading,

            packages,
            packagesLoading,
            packageLoading,
            packagesError,

            clearDocuments,
            fetchDocuments,
            uploadDocument,
            generateDownloadUrl,
            deleteDocument,

            fetchPackages,
            fetchPackageByLead,
            fetchPackageById,

            createPackage,
            updatePackage,
            deletePackage,
        ]
    );

    return (
        <DocumentsContext.Provider value={value}>
            {children}
        </DocumentsContext.Provider>
    );
}

// ==========================================
// HOOK
// ==========================================

export function useDocuments() {

    const context = useContext(DocumentsContext);

    if (!context) {
        throw new Error(
            "useDocuments deve ser usado dentro de DocumentsProvider"
        );
    }

    return context;
}
