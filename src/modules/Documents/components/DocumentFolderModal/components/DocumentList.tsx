import type { LeadDocumentResponse, LeadPackageParticipantResponse, LeadPackageResponse } from "@/services/document/Type/documentTypes";
import { ChevronDown, Eye, FileText, Folder, Plus } from "lucide-react";
import { documentTypeLabels, formatDate, formatFileSize } from "../utils/DocumentFolderUtils";

interface Props {
    loading: boolean;
    error: string | null;
    loadingParticipants: boolean;
    folder: LeadPackageResponse | null;
    participants: LeadPackageParticipantResponse[];
    handleSelectParticipant: (participant: LeadPackageParticipantResponse) => void;
    selectedParticipant: string | null;
    selectedParticipantDocuments: LeadDocumentResponse[];
    groupedDocuments: [string, LeadDocumentResponse[]][];
    expandedGroups: string[];
    handleOpenGroupViewer: (groupDocuments: LeadDocumentResponse[]) => void;
    handleAddDocumentOpen: (open: boolean) => void;
    toggleGroup: (type: string) => void;
}

export default function DocumentList({
    loading,
    error,
    loadingParticipants,
    folder,
    participants,
    handleSelectParticipant,
    selectedParticipant,
    selectedParticipantDocuments,
    handleAddDocumentOpen,
    groupedDocuments,
    expandedGroups,
    toggleGroup,
    handleOpenGroupViewer,
}: Props) {

    

    return (
        <div className="min-h-40 flex-1 overflow-y-auto rounded-2xl border border-slate-200 p-4">

            {loading ? (
                <div className="flex h-40 items-center justify-center">
                    Carregando documentos...
                </div>
            ) : error ? (
                <div className="flex h-40 items-center justify-center text-sm text-red-600">
                    {error}
                </div>
            ) : !folder ? (
                <div className="flex h-40 items-center justify-center text-sm text-slate-500">
                    Crie uma pasta para adicionar documentos.
                </div>
            ) : loadingParticipants ? (
                <div className="flex h-40 items-center justify-center text-sm text-slate-500">
                    Carregando participantes...
                </div>
            ) : participants.length === 0 ? (
                <div className="flex h-40 items-center justify-center text-sm text-slate-500">
                    Nenhum participante encontrado.
                </div>
            ) : (
                <div className="space-y-4">

                    {/* SELEÇÃO DE PARTICIPANTES */}
                    <div className="flex flex-wrap gap-2">
                        {participants.map((participant) => (
                            <button
                                key={participant.id}
                                type="button"
                                onClick={() => handleSelectParticipant(participant)}
                                className={`
                            rounded-xl border px-4 py-3 text-left transition
                            ${selectedParticipant === participant.id
                                        ? "border-slate-800 bg-slate-100"
                                        : "border-slate-200 hover:bg-slate-50"
                                    }
                        `}
                            >
                                <span className="block text-sm font-semibold text-slate-800">
                                    {participant.nome}
                                </span>

                                <span className="mt-1 block text-xs text-slate-500">
                                    {participant.tipo === "PRINCIPAL"
                                        ? "Participante principal"
                                        : "Participante secundário"}
                                </span>
                            </button>
                        ))}
                    </div>

                    {/* DOCUMENTOS DO PARTICIPANTE */}
                    {selectedParticipant && (
                        <>
                            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                                <div>
                                    <h4 className="text-sm font-semibold text-slate-800">
                                        Documentos de{" "}
                                        {participants.find(
                                            (p) => p.id === selectedParticipant
                                        )?.nome}
                                    </h4>

                                    <p className="mt-1 text-xs text-slate-500">
                                        {selectedParticipantDocuments.length} arquivos
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => handleAddDocumentOpen(true)}
                                    className="flex items-center gap-2 rounded-xl bg-black px-4 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800"
                                >
                                    <Plus size={16} />
                                    Adicionar documentos
                                </button>
                            </div>

                            {selectedParticipantDocuments.length === 0 ? (
                                <div className="flex h-32 flex-col items-center justify-center gap-2 text-center">
                                    <FileText size={26} className="text-slate-300" />
                                    <p className="text-sm text-slate-500">
                                        Nenhum documento enviado para este participante.
                                    </p>
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    {groupedDocuments.map(([type, groupDocuments]) => {
                                        const expanded = expandedGroups.includes(type);

                                        return (
                                            <div
                                                key={type}
                                                className="overflow-hidden rounded-xl border border-slate-200"
                                            >
                                                <div className="flex items-center justify-between gap-3 bg-slate-50 px-4 py-3">
                                                    <button
                                                        type="button"
                                                        onClick={() => toggleGroup(type)}
                                                        className="flex min-w-0 flex-1 items-center gap-3 text-left"
                                                    >
                                                        <Folder size={19} className="shrink-0 text-slate-600" />

                                                        <div className="min-w-0">
                                                            <p className="truncate text-sm font-semibold text-slate-800">
                                                                {documentTypeLabels[type] ?? type}
                                                            </p>

                                                            <p className="text-xs text-slate-500">
                                                                {groupDocuments.length} documentos
                                                            </p>
                                                        </div>

                                                        <ChevronDown
                                                            size={18}
                                                            className={`ml-auto shrink-0 transition-transform ${expanded ? "rotate-180" : ""
                                                                }`}
                                                        />
                                                    </button>

                                                    <button
                                                        type="button"
                                                        onClick={() => handleOpenGroupViewer(groupDocuments)}
                                                        className="flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100"
                                                    >
                                                        <Eye size={14} />
                                                        <span className="hidden sm:inline">
                                                            Visualizar todos
                                                        </span>
                                                    </button>
                                                </div>

                                                {expanded && (
                                                    <div className="divide-y divide-slate-100">
                                                        {groupDocuments.map((document) => (
                                                            <div
                                                                key={document.id}
                                                                className="flex items-center gap-4 px-5 py-4 hover:bg-slate-50"
                                                            >
                                                                <FileText size={18} className="shrink-0 text-slate-600" />

                                                                <div className="min-w-0 flex-1">
                                                                    <p className="truncate text-sm font-semibold text-slate-800">
                                                                        {document.originalFileName}
                                                                    </p>

                                                                    <p className="mt-1 text-xs text-slate-400">
                                                                        {formatFileSize(document.sizeBytes)}
                                                                        {" · "}
                                                                        {formatDate(document.createdAt)}
                                                                    </p>
                                                                </div>

                                                                <span className="hidden text-xs text-slate-500 sm:inline">
                                                                    {document.contentType.split("/").pop()?.toUpperCase()}
                                                                </span>
                                                            </div>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </>
                    )}
                </div>
            )}
        </div>
    )
}