
import {
    X,
    ChevronLeft,
    ChevronRight,
    FileText,
    Download,
    LoaderCircle,
    Trash2,
} from "lucide-react";

import { useEffect, useState } from "react";

import type { LeadDocumentResponse } from "@/services/document/Type/documentTypes";

import { getCachedDocumentBlob } from "@/services/document/documentService";

interface DocumentGroupViewerProps {
    open: boolean;
    packageId: string;
    documents: LeadDocumentResponse[];
    initialIndex?: number;
    onClose: () => void;
    onDelete: (documentId: string) => Promise<void>;
}

export default function DocumentGroupViewer({
    open,
    packageId,
    documents,
    initialIndex = 0,
    onClose,
    onDelete
}: DocumentGroupViewerProps) {
    const [currentIndex, setCurrentIndex] = useState(initialIndex);
    const [blob, setBlob] = useState<Blob | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [deleting, setDeleting] = useState(false);

    const document = documents[currentIndex];

    useEffect(() => {
        if (open) {
            setCurrentIndex(initialIndex);
        }
    }, [open, initialIndex]);

    useEffect(() => {
        if (!open || !document) return;

        let cancelled = false;

        setBlob(null);
        setError(null);
        setLoading(true);

        getCachedDocumentBlob(packageId, document.id)
            .then((result) => {
                if (!cancelled) {
                    setBlob(result);
                }
            })
            .catch((err) => {
                console.error("Erro ao carregar documento:", err);

                if (!cancelled) {
                    setError("Não foi possível carregar este documento.");
                }
            })
            .finally(() => {
                if (!cancelled) {
                    setLoading(false);
                }
            });

        return () => {
            cancelled = true;
        };
    }, [open, packageId, document?.id]);

    useEffect(() => {
        if (!blob) {
            setPreviewUrl(null);
            return;
        }

        const url = URL.createObjectURL(blob);
        setPreviewUrl(url);

        return () => {
            URL.revokeObjectURL(url);
        };
    }, [blob]);

    if (!open || !document) return null;

    const isImage = document.contentType.startsWith("image/");
    const isPdf = document.contentType === "application/pdf";
    const canPreview = isImage || isPdf;

    const goToDocument = (index: number) => {
        if (index < 0 || index >= documents.length) return;

        setCurrentIndex(index);
    };

    const downloadDocument = () => {
        if (!previewUrl) return;

        const link = window.document.createElement("a");

        link.href = previewUrl;
        link.download = document.originalFileName;

        window.document.body.appendChild(link);
        link.click();
        link.remove();
    };

    const handleDeleteDocument = async () => {
        if (!document || deleting) return;

        const confirmed = window.confirm(
            `Deseja realmente excluir "${document.originalFileName}"?`
        );

        if (!confirmed) return;

        setDeleting(true);
        setError(null);

        try {
            await onDelete(document.id);
            onClose();
        } catch (error) {
            console.error("Erro ao excluir documento:", error);
            setError("Não foi possível excluir este documento.");
        } finally {
            setDeleting(false);
        }
    };

    return (
        <div className="
            fixed inset-0 z-70 flex items-center
            justify-center bg-black/70 p-3 sm:p-6
        ">
            <div className="
                flex h-[90vh] w-full max-w-6xl
                flex-col overflow-hidden rounded-2xl
                bg-white shadow-2xl
            ">
                {/* CABEÇALHO */}
                <header className="
                    flex shrink-0 items-center justify-between
                    gap-4 border-b border-slate-200 px-5 py-4
                ">
                    <div className="flex min-w-0 items-center gap-3">
                        <div className="
                            flex h-10 w-10 shrink-0 items-center
                            justify-center rounded-xl bg-slate-100
                            text-slate-600
                        ">
                            <FileText size={20} />
                        </div>

                        <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-slate-800">
                                {document.originalFileName}
                            </p>

                            <p className="text-xs text-slate-500">
                                Documento {currentIndex + 1} de {documents.length}
                            </p>
                        </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                        <button
                            type="button"
                            onClick={handleDeleteDocument}
                            disabled={deleting}
                            title="Excluir documento"
                            className="
        flex items-center gap-2 rounded-lg
        border border-red-200 px-3 py-2
        text-xs font-medium text-red-600
        transition hover:bg-red-50
        disabled:cursor-not-allowed disabled:opacity-40
    "
                        >
                            {deleting ? (
                                <LoaderCircle size={15} className="animate-spin" />
                            ) : (
                                <Trash2 size={15} />
                            )}

                            <span className="hidden sm:inline">
                                Excluir
                            </span>
                        </button>
                        <button
                            type="button"
                            onClick={downloadDocument}
                            disabled={!previewUrl}
                            className="
                                flex items-center gap-2 rounded-lg
                                border border-slate-200 px-3 py-2
                                text-xs font-medium text-slate-600
                                transition hover:bg-slate-50
                                disabled:cursor-not-allowed disabled:opacity-40
                            "
                        >
                            <Download size={15} />
                            <span className="hidden sm:inline">Baixar</span>
                        </button>

                        <button
                            type="button"
                            onClick={onClose}
                            className="
                                rounded-lg p-2 text-slate-400
                                transition hover:bg-slate-100
                                hover:text-slate-700
                            "
                        >
                            <X size={20} />
                        </button>
                    </div>
                </header>

                {/* VISUALIZAÇÃO */}
                <main className="
                    flex min-h-0 flex-1 items-center
                    justify-center overflow-auto bg-slate-100 p-3
                ">
                    {loading ? (
                        <div className="flex flex-col items-center gap-3">
                            <LoaderCircle
                                size={30}
                                className="animate-spin text-slate-500"
                            />

                            <p className="text-sm text-slate-500">
                                Carregando documento...
                            </p>
                        </div>
                    ) : error ? (
                        <p className="text-sm font-medium text-red-600">
                            {error}
                        </p>
                    ) : previewUrl && isImage ? (
                        <img
                            src={previewUrl}
                            alt={document.originalFileName}
                            className="max-h-full max-w-full object-contain"
                        />
                    ) : previewUrl && isPdf ? (
                        <iframe
                            src={previewUrl}
                            title={document.originalFileName}
                            className="h-full w-full rounded-lg bg-white"
                        />
                    ) : previewUrl && !canPreview ? (
                        <div className="
                            flex flex-col items-center gap-3
                            rounded-2xl bg-white p-8 text-center
                            shadow-sm
                        ">
                            <FileText size={42} className="text-slate-400" />

                            <p className="text-sm font-semibold text-slate-700">
                                Pré-visualização indisponível
                            </p>

                            <p className="text-xs text-slate-500">
                                Este formato precisa ser baixado para ser aberto.
                            </p>

                            <button
                                type="button"
                                onClick={downloadDocument}
                                className="
                                    flex items-center gap-2 rounded-xl
                                    bg-black px-4 py-2.5 text-sm
                                    font-medium text-white hover:bg-slate-800
                                "
                            >
                                <Download size={16} />
                                Baixar documento
                            </button>
                        </div>
                    ) : null}
                </main>

                {/* NAVEGAÇÃO */}
                <footer className="
                    flex shrink-0 items-center justify-between
                    border-t border-slate-200 px-5 py-3
                ">
                    <button
                        type="button"
                        onClick={() => goToDocument(currentIndex - 1)}
                        disabled={currentIndex === 0}
                        className="
                            flex items-center gap-2 rounded-lg
                            border border-slate-200 px-3 py-2
                            text-sm font-medium text-slate-600
                            transition hover:bg-slate-50
                            disabled:cursor-not-allowed disabled:opacity-40
                        "
                    >
                        <ChevronLeft size={17} />
                        Anterior
                    </button>

                    <span className="text-xs text-slate-500">
                        {currentIndex + 1} / {documents.length}
                    </span>

                    <button
                        type="button"
                        onClick={() => goToDocument(currentIndex + 1)}
                        disabled={currentIndex === documents.length - 1}
                        className="
                            flex items-center gap-2 rounded-lg
                            border border-slate-200 px-3 py-2
                            text-sm font-medium text-slate-600
                            transition hover:bg-slate-50
                            disabled:cursor-not-allowed disabled:opacity-40
                        "
                    >
                        Próximo
                        <ChevronRight size={17} />
                    </button>
                </footer>
            </div>
        </div>
    );
}
