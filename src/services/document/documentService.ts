
import axios from "axios";

import { api } from "../api/api";
import { unwrapApiResponse } from "../api/unwrap";

import type { ApiResponse } from "@/shared/types/api";

import type {
    DocumentUploadRequest,
    DocumentUploadResponse,
    DocumentUploadConfirmationRequest,
    LeadDocumentResponse,
    LeadPackageRequest,
    LeadPackageResponse,
    TipoDocumento,
    LeadPackageParticipantRequest,
    LeadPackageParticipantResponse,
} from "@/services/document/Type/documentTypes";


export async function createLeadPackage(
    request: LeadPackageRequest
): Promise<LeadPackageResponse> {
    const response = await api.post<
        ApiResponse<LeadPackageResponse>
    >("/lead-packages", request);

    return unwrapApiResponse(response.data);
}

export async function getLeadPackageByLead(
    leadId: string
): Promise<LeadPackageResponse> {
    const response = await api.get<ApiResponse<LeadPackageResponse>>(
        `/lead-packages/lead/${leadId}`
    );

    return unwrapApiResponse(response.data);
}


export async function getLeadPackageById(
    packageId: string
): Promise<LeadPackageResponse> {
    const response = await api.get<ApiResponse<LeadPackageResponse>>(
        `/lead-packages/${packageId}`
    );

    return unwrapApiResponse(response.data);
}

export async function updateLeadPackage(
    packageId: string,
    request: LeadPackageRequest
): Promise<LeadPackageResponse> {
    const response = await api.put<ApiResponse<LeadPackageResponse>>(
        `/lead-packages/${packageId}`,
        request
    );

    return unwrapApiResponse(response.data);
}

export async function deleteLeadPackage(
    packageId: string
): Promise<void> {
    await api.delete(`/lead-packages/${packageId}`);
}


// ==========================================
// PARTICIPANTES DA PASTA
// ==========================================

export async function getPackageParticipants(
    packageId: string
): Promise<LeadPackageParticipantResponse[]> {
    const response = await api.get<
        ApiResponse<LeadPackageParticipantResponse[]>
    >(`/lead-packages/${packageId}/participants`);

    return unwrapApiResponse(response.data);
}

export async function createPackageParticipant(
    packageId: string,
    request: LeadPackageParticipantRequest
): Promise<LeadPackageParticipantResponse> {
    const response = await api.post<
        ApiResponse<LeadPackageParticipantResponse>
    >(`/lead-packages/${packageId}/participants`, request);

    return unwrapApiResponse(response.data);
}

export async function updatePackageParticipant(
    packageId: string,
    participantId: string,
    request: LeadPackageParticipantRequest
): Promise<LeadPackageParticipantResponse> {
    const response = await api.put<
        ApiResponse<LeadPackageParticipantResponse>
    >(
        `/lead-packages/${packageId}/participants/${participantId}`,
        request
    );

    return unwrapApiResponse(response.data);
}

export async function deletePackageParticipant(
    packageId: string,
    participantId: string
): Promise<void> {
    await api.delete(
        `/lead-packages/${packageId}/participants/${participantId}`
    );
}

// ==========================================
// LISTAGEM DE DOCUMENTOS DO PACOTE
// ==========================================

export async function getPackageDocuments(
    packageId: string
): Promise<LeadDocumentResponse[]> {

    const response = await api.get<
        ApiResponse<LeadDocumentResponse[]>
    >(`/lead-packages/${packageId}/documents`);

    return unwrapApiResponse(response.data);
}

// ==========================================
// GERAR URL DE UPLOAD
// ==========================================

export async function generateDocumentUploadUrl(
    packageId: string,
    participantId: string,
    request: DocumentUploadRequest
): Promise<DocumentUploadResponse> {

    const response = await api.post<
        ApiResponse<DocumentUploadResponse>
    >(
        `/lead-packages/${packageId}/documents/participants/${participantId}/upload-url`,
        request
    );

    return unwrapApiResponse(response.data);
}

// ==========================================
// UPLOAD DIRETO PARA O R2
// ==========================================

export async function uploadDocumentToR2(
    uploadUrl: string,
    file: File
): Promise<void> {

    await axios.put(uploadUrl, file, {
        headers: {
            "Content-Type": file.type,
        },
    });
}

// ==========================================
// CONFIRMAR UPLOAD
// ==========================================

export async function confirmDocumentUpload(
    packageId: string,
    participantId: string,
    documentId: string,
    request: DocumentUploadConfirmationRequest
): Promise<LeadDocumentResponse> {

    const response = await api.post<
        ApiResponse<LeadDocumentResponse>
    >(
        `/lead-packages/${packageId}/documents/participants/${participantId}/${documentId}/confirm`,
        request
    );

    return unwrapApiResponse(response.data);
}

export async function getAllLeadPackages(): Promise<LeadPackageResponse[]> {
    const response = await api.get<ApiResponse<LeadPackageResponse[]>>(
        "/lead-packages"
    );

    return unwrapApiResponse(response.data);
}

// ==========================================
// UPLOAD COMPLETO
// ==========================================
export async function uploadPackageDocument(
    packageId: string,
    participantId: string,
    file: File,
    tipoDocumento: TipoDocumento
): Promise<LeadDocumentResponse> {

    const request: DocumentUploadRequest = {
        originalFileName: file.name,
        contentType: file.type,
        sizeBytes: file.size,
        tipoDocumento,
    };

    const uploadData = await generateDocumentUploadUrl(
        packageId,
        participantId,
        request
    );

    try {
        await uploadDocumentToR2(
            uploadData.uploadUrl,
            file
        );

        return await confirmDocumentUpload(
            packageId,
            participantId,
            uploadData.documentId,
            request
        );

    } catch (error) {

        try {
            await cancelDocumentUpload(
                packageId,
                participantId,
                uploadData.documentId
            );

        } catch (cleanupError) {
            console.error(
                "Não foi possível limpar o upload pendente:",
                cleanupError
            );
        }

        throw error;
    }
}


// ==========================================
// GERAR URL DE DOWNLOAD
// ==========================================

export async function generateDocumentDownloadUrl(
    packageId: string,
    documentId: string
): Promise<string> {

    const response = await api.get<ApiResponse<string>>(
        `/lead-packages/${packageId}/documents/${documentId}/download`
    );

    return unwrapApiResponse(response.data);
}

// ==========================================
// EXCLUIR DOCUMENTO
// ==========================================

export async function deletePackageDocument(
    packageId: string,
    documentId: string
): Promise<void> {
    await api.delete(
        `/lead-packages/${packageId}/documents/${documentId}`
    );

    invalidateDocumentPreviewCache(packageId, documentId);
}


// ==========================================
// CANCELAR UPLOAD PENDENTE
// ==========================================
export async function cancelDocumentUpload(
    packageId: string,
    participantId: string,
    documentId: string
): Promise<void> {
    await api.delete(
        `/lead-packages/${packageId}/documents/participants/${participantId}/${documentId}/upload`
    );
}

// ==========================================
// CACHE DE VISUALIZAÇÃO DOS DOCUMENTOS
// ==========================================

const documentBlobCache = new Map<string, Promise<Blob>>();

export async function getCachedDocumentBlob(
    packageId: string,
    documentId: string
): Promise<Blob> {
    const cacheKey = `${packageId}:${documentId}`;

    const cachedBlob = documentBlobCache.get(cacheKey);

    if (cachedBlob) {
        return cachedBlob;
    }

    const request = (async () => {
        const downloadUrl = await generateDocumentDownloadUrl(
            packageId,
            documentId
        );

        const response = await axios.get<Blob>(downloadUrl, {
            responseType: "blob",
        });

        return response.data;
    })();

    documentBlobCache.set(cacheKey, request);

    try {
        return await request;
    } catch (error) {
        // Permite tentar novamente se o download falhar.
        documentBlobCache.delete(cacheKey);
        throw error;
    }
}

export function invalidateDocumentPreviewCache(
    packageId: string,
    documentId: string
) {
    documentBlobCache.delete(`${packageId}:${documentId}`);
}