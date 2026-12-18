import { useMemo, useState } from "react";

import type {
    LeadSummary,
    LeadDocumentResponse,
    LeadPackageParticipantResponse,
    LeadPackageRequest,
    LeadPackageResponse,
} from "@/services/document/Type/documentTypes";

import CreateLeadPackageModal from "../CreateFolder/CreateLeadFolderModal";
import AddDocumentsModal from "../DocumentsUpload/DocumentsAddUpload";
import DocumentGroupViewer from "../DocumentGroupViewer/DocumentGroupViewer";
import { deletePackageDocument, getPackageParticipants } from "@/services/document/documentService";
import AddParticipantModal from "../AddParticipantModal/AddParticipantModal";
import { usePackageParticipant } from "./hooks/usePackageParticipant";
import DocumentFolderHeader from "./components/DocumentFolderHeader";
import DocumentFolderInfo from "./components/DocumentFolderInfo";
import DocumentList from "./components/DocumentList";
import DocumentFolderFooter from "./components/DocumentFolderFooter";

interface ConfigureFolderModalProps {
    open: boolean;
    lead: LeadSummary | null;
    folder: LeadPackageResponse | null;
    documents: LeadDocumentResponse[];
    loading: boolean;
    error: string | null;
    perfis: string[];
    creatingFolder: boolean;
    deletingPackage?: boolean;
    onDeletePackage: () => Promise<void>;
    onCreateFolder: (data: LeadPackageRequest) => Promise<void>;
    onRefreshDocuments: () => Promise<void>;
    onClose: () => void;
}


export default function ConfigureFolderModal({
    open,
    lead,
    folder,
    documents,
    loading,
    error,
    perfis,
    creatingFolder,
    onCreateFolder,
    onRefreshDocuments,
    onClose,
    onDeletePackage,
    deletingPackage
}: ConfigureFolderModalProps) {

    const {
        loadingParticipants,
        participants,
        selectedParticipant,
        setSelectedParticipant,
        setParticipants,
    } = usePackageParticipant(open, folder);

    const [createFolderOpen, setCreateFolderOpen] = useState(false);
    const [addDocumentsOpen, setAddDocumentsOpen] = useState(false);
    const [expandedGroups, setExpandedGroups] = useState<string[]>([]);

    const [addParticipantOpen, setAddParticipantOpen] = useState(false);

    const [viewerDocuments, setViewerDocuments] =
        useState<LeadDocumentResponse[] | null>(null);

    const [viewerInitialIndex, setViewerInitialIndex] = useState(0);

    const handleOpenGroupViewer = (
        groupDocuments: LeadDocumentResponse[]
    ) => {
        setViewerInitialIndex(0);
        setViewerDocuments(groupDocuments);
    };

    const handleDeleteDocument = async (documentId: string) => {
        if (!folder) return;

        await deletePackageDocument(folder.id, documentId);

        await onRefreshDocuments();
    };

    function handleSelectParticipant(participant: LeadPackageParticipantResponse) {
        setSelectedParticipant(participant.id);
        setExpandedGroups([]);
    }

    const selectedParticipantDocuments = useMemo(() => {
        if (!selectedParticipant) return [];

        return documents.filter(
            (document) => document.participantId === selectedParticipant
        );
    }, [documents, selectedParticipant]);

    const groupedDocuments = useMemo(() => {
        const groups = new Map<string, LeadDocumentResponse[]>();

        selectedParticipantDocuments.forEach((document) => {
            const type = document.tipoDocumento;

            if (!groups.has(type)) {
                groups.set(type, []);
            }

            groups.get(type)!.push(document);
        });

        return Array.from(groups.entries());
    }, [selectedParticipantDocuments]);

    const toggleGroup = (type: string) => {
        setExpandedGroups((current) =>
            current.includes(type)
                ? current.filter((item) => item !== type)
                : [...current, type]
        );
    };

    if (!open || !lead) return null;

    return (
        <>
            <div className="
                fixed inset-0 z-50 flex items-center
                justify-center bg-black/50 p-3 sm:p-5
            ">
                <div className="
                    flex h-[92vh] w-full max-w-6xl
                    flex-col overflow-hidden rounded-2xl
                    border border-slate-200 bg-white shadow-2xl
                ">

                    {/* CABEÇALHO */}
                    <DocumentFolderHeader
                        folder={folder}
                        lead={lead}
                        handleAddParticipanOpen={() => setAddParticipantOpen(true)}
                        onClose={onClose}
                        onDeletePackage={onDeletePackage}
                        deletingPackage={deletingPackage}
                    />

                    {/* CONTEÚDO */}
                    <main className="
                        flex min-h-0 flex-1 flex-col
                        gap-6 overflow-y-auto p-5 sm:p-2
                    ">

                        {/* INFORMAÇÕES DA PASTA */}
                        <DocumentFolderInfo folder={folder} handleCreateFolderOpen={setCreateFolderOpen} />

                        {/* DOCUMENTOS */}
                        <DocumentList
                            error={error}
                            expandedGroups={expandedGroups}
                            folder={folder}
                            groupedDocuments={groupedDocuments}
                            handleAddDocumentOpen={() => setAddDocumentsOpen(true)}
                            handleOpenGroupViewer={handleOpenGroupViewer}
                            handleSelectParticipant={handleSelectParticipant}
                            loading={loading}
                            loadingParticipants={loadingParticipants}
                            participants={participants}
                            selectedParticipant={selectedParticipant}
                            selectedParticipantDocuments={selectedParticipantDocuments}
                            toggleGroup={toggleGroup}
                        />


                    </main>

                    {/* RODAPÉ */}
                    <DocumentFolderFooter onClose={onClose} />
                </div >
            </div >

            {/* MODAL DE CRIAÇÃO DA PASTA */}
            < CreateLeadPackageModal
                open={createFolderOpen}
                lead={lead}
                perfis={perfis}
                loading={creatingFolder}
                onClose={() => setCreateFolderOpen(false)
                }
                onConfirm={onCreateFolder}
            />

            {/* MODAL DE ENVIO DE DOCUMENTOS */}
            {
                folder && selectedParticipant && (
                    <AddDocumentsModal
                        open={addDocumentsOpen}
                        packageId={folder.id}
                        participantId={selectedParticipant}
                        existingDocuments={selectedParticipantDocuments}
                        onClose={() => setAddDocumentsOpen(false)}
                        onUploadComplete={onRefreshDocuments}
                    />
                )
            }

            {/* VISUALIZADOR DE DOCUMENTOS */}
            {
                folder && viewerDocuments && (
                    <DocumentGroupViewer
                        open={true}
                        packageId={folder.id}
                        documents={viewerDocuments}
                        initialIndex={viewerInitialIndex}
                        onClose={() => setViewerDocuments(null)}
                        onDelete={handleDeleteDocument}
                    />
                )
            }

            {folder && (
                <AddParticipantModal
                    open={addParticipantOpen}
                    packageId={folder.id}
                    onClose={() => setAddParticipantOpen(false)}
                    onCreated={async () => {
                        const response = await getPackageParticipants(folder.id);
                        setParticipants(response);
                    }}
                />
            )}
        </>
    );
}
