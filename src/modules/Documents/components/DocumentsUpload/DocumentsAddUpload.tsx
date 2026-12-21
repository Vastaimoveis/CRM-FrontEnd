
import {
    X,
    Upload,
    FileText,
    Trash2,
    CheckCircle2,
    AlertCircle,
    LoaderCircle,
} from "lucide-react";

import {
    useMemo,
    useRef,
    useState,
    type ChangeEvent,
    type DragEvent,
} from "react";

import {
    type TipoDocumento,
    type LeadDocumentResponse,
} from "@/services/document/Type/documentTypes";

import { uploadPackageDocument } from "@/services/document/documentService";
import { DOCUMENT_CATEGORIES } from "@/services/document/Type/documentCategories";
import { formatFileSize } from "./DocumentTypes/useFormatFileSize";
import { DocumentPreview } from "./DocumentsPreview";

interface AddDocumentsModalProps {
    open: boolean;
    packageId: string;
    participantId: string;
    existingDocuments: LeadDocumentResponse[];
    onClose: () => void;
    onUploadComplete: () => Promise<void>;
}

type UploadStatus = "PENDENTE" | "ENVIANDO" | "CONCLUIDO" | "ERRO";

interface PendingDocument {
    id: string;
    file: File;
    tipoDocumento: TipoDocumento;
    status: UploadStatus;
    error?: string;
}

const MAX_FILE_SIZE = 15 * 1024 * 1024;

const ALLOWED_MIME_TYPES = [
    "application/pdf",
    "image/jpeg",
    "image/png",
    "image/webp",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
];



function getErrorMessage(error: unknown): string {
    if (
        typeof error === "object" &&
        error !== null &&
        "response" in error
    ) {
        const response = (
            error as {
                response?: {
                    data?: {
                        message?: string;
                        error?: string;
                    };
                };
            }
        ).response;

        return (
            response?.data?.message ??
            response?.data?.error ??
            "Não foi possível enviar o arquivo."
        );
    }

    if (error instanceof Error) {
        return error.message;
    }

    return "Não foi possível enviar o arquivo.";
}


export default function AddDocumentsModal({
    open,
    packageId,
    participantId,
    existingDocuments,
    onClose,
    onUploadComplete,
}: AddDocumentsModalProps) {
    const [selectedCategory, setSelectedCategory] =
        useState<TipoDocumento>("CPF_RG_CNH");

    const [pendingDocuments, setPendingDocuments] =
        useState<PendingDocument[]>([]);

    const [uploading, setUploading] = useState(false);
    const [generalError, setGeneralError] = useState<string | null>(null);
    const [successMessage, setSuccessMessage] = useState<string | null>(null);

    const fileInputRef = useRef<HTMLInputElement>(null);
    const [isDragging, setIsDragging] = useState(false);


    const selectedCategoryData = DOCUMENT_CATEGORIES.find(
        (category) => category.tipo === selectedCategory
    );

    const documentsCount = useMemo(() => {
        return DOCUMENT_CATEGORIES.map((category) => {
            const savedCount = existingDocuments.filter(
                (document) => document.tipoDocumento === category.tipo
            ).length;

            const pendingCount = pendingDocuments.filter(
                (document) => document.tipoDocumento === category.tipo
            ).length;

            return {
                tipo: category.tipo,
                count: savedCount + pendingCount,
                limit: category.limit,
            };
        });
    }, [existingDocuments, pendingDocuments]);

    const getCategoryCount = (tipo: TipoDocumento) => {
        return documentsCount.find((item) => item.tipo === tipo)?.count ?? 0;
    };
    const isUploadDisabled =
        uploading ||
        !selectedCategoryData ||
        getCategoryCount(selectedCategory) >= selectedCategoryData.limit;

    const handleDrop = (event: DragEvent<HTMLDivElement>) => {
        event.preventDefault();
        event.stopPropagation();

        setIsDragging(false);

        if (isUploadDisabled) return;

        const files = Array.from(event.dataTransfer.files);

        handleFiles(files);
    };

    const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
        event.preventDefault();
        event.stopPropagation();

        if (!isUploadDisabled) {
            setIsDragging(true);
        }
    };

    const handleDragLeave = (event: DragEvent<HTMLDivElement>) => {
        event.preventDefault();

        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
            setIsDragging(false);
        }
    };
    const handleFiles = (files: File[]) => {
        if (files.length === 0 || uploading) return;

        setGeneralError(null);
        setSuccessMessage(null);

        const category = DOCUMENT_CATEGORIES.find(
            (item) => item.tipo === selectedCategory
        );

        if (!category) return;

        const currentCount = getCategoryCount(selectedCategory);
        const availableSlots = category.limit - currentCount;

        if (availableSlots <= 0) {
            setGeneralError(
                `O limite de ${category.limit} arquivos para esta categoria já foi atingido.`
            );
            return;
        }

        const validFiles: PendingDocument[] = [];
        const errors: string[] = [];

        for (const file of files) {
            if (file.size > MAX_FILE_SIZE) {
                errors.push(
                    `${file.name}: o arquivo ultrapassa o limite de 15 MB.`
                );
                continue;
            }

            if (!ALLOWED_MIME_TYPES.includes(file.type)) {
                errors.push(
                    `${file.name}: formato de arquivo não permitido.`
                );
                continue;
            }

            if (validFiles.length >= availableSlots) {
                errors.push(
                    `${file.name}: limite de arquivos da categoria atingido.`
                );
                continue;
            }

            validFiles.push({
                id: crypto.randomUUID(),
                file,
                tipoDocumento: selectedCategory,
                status: "PENDENTE",
            });
        }

        if (validFiles.length > 0) {
            setPendingDocuments((current) => [
                ...current,
                ...validFiles,
            ]);
        }

        if (errors.length > 0) {
            setGeneralError(errors.join("\n"));
        }
    };

    const handleSelectFiles = (
        event: ChangeEvent<HTMLInputElement>
    ) => {
        const files = Array.from(event.target.files ?? []);

        // Permite selecionar novamente o mesmo arquivo.
        event.target.value = "";

        handleFiles(files);
    };

    const handleRemoveFile = (id: string) => {
        if (uploading) return;

        setPendingDocuments((current) =>
            current.filter((document) => document.id !== id)
        );
    };

    const handleUpload = async () => {
        const documentsToUpload = pendingDocuments.filter(
            (document) =>
                document.status === "PENDENTE" ||
                document.status === "ERRO"
        );

        if (documentsToUpload.length === 0 || uploading) return;

        setUploading(true);
        setGeneralError(null);
        setSuccessMessage(null);

        let successfulUploads = 0;

        try {
            for (const document of documentsToUpload) {
                setPendingDocuments((current) =>
                    current.map((item) =>
                        item.id === document.id
                            ? { ...item, status: "ENVIANDO", error: undefined }
                            : item
                    )
                );

                try {
                    await uploadPackageDocument(
                        packageId,
                        participantId,
                        document.file,
                        document.tipoDocumento
                    );

                    successfulUploads++;

                    setPendingDocuments((current) =>
                        current.map((item) =>
                            item.id === document.id
                                ? { ...item, status: "CONCLUIDO", error: undefined }
                                : item
                        )
                    );
                } catch (error) {
                    setPendingDocuments((current) =>
                        current.map((item) =>
                            item.id === document.id
                                ? {
                                    ...item,
                                    status: "ERRO",
                                    error: getErrorMessage(error),
                                }
                                : item
                        )
                    );
                }
            }

            if (successfulUploads > 0) {
                try {
                    await onUploadComplete();

                    // Remove da fila apenas os arquivos confirmados e
                    // já atualizados na listagem do componente pai.
                    setPendingDocuments((current) =>
                        current.filter(
                            (item) => item.status !== "CONCLUIDO"
                        )
                    );

                    setSuccessMessage(
                        successfulUploads === 1
                            ? "Documento enviado com sucesso."
                            : `${successfulUploads} documentos enviados com sucesso.`
                    );
                } catch {
                    setGeneralError(
                        "Os arquivos foram enviados, mas não foi possível atualizar a listagem. Feche e abra novamente a pasta para conferir."
                    );
                }
            }

            const failedCount = documentsToUpload.length - successfulUploads;

            if (failedCount > 0) {
                setGeneralError(
                    `${failedCount} arquivo(s) não puderam ser enviados. Verifique os erros e tente novamente.`
                );
            }
        } finally {
            setUploading(false);
        }
    };

    const handleClose = () => {
        if (uploading) return;

        setPendingDocuments([]);
        setGeneralError(null);
        setSuccessMessage(null);
        setSelectedCategory("CPF_RG_CNH");

        onClose();
    };

    if (!open) return null;

    return (
        <div className="
            fixed inset-0 z-60 flex items-center
            justify-center bg-black/60 p-3 sm:p-5
        ">
            <div className="
                flex max-h-[90vh] w-full max-w-3xl
                flex-col overflow-hidden rounded-2xl
                bg-white shadow-2xl
            ">

                {/* CABEÇALHO */}
                <header className="
                    flex shrink-0 items-center justify-between
                    border-b border-slate-200 px-6 py-5
                ">
                    <div>
                        <h2 className="text-lg font-semibold text-slate-900">
                            Adicionar documentos
                        </h2>

                        <p className="mt-1 text-sm text-slate-500">
                            Selecione a categoria e os arquivos que deseja enviar.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={handleClose}
                        disabled={uploading}
                        className="
                            rounded-lg p-2 text-slate-400
                            transition hover:bg-slate-100
                            hover:text-slate-700
                            disabled:cursor-not-allowed disabled:opacity-40
                        "
                    >
                        <X size={20} />
                    </button>
                </header>

                {/* CONTEÚDO */}
                <main className="
                    flex min-h-0 flex-1 flex-col
                    gap-5 overflow-y-auto p-5 sm:p-6
                ">

                    {/* REGRAS */}
                    <div className="
                        rounded-xl border border-slate-200
                        bg-slate-50 p-4
                    ">
                        <p className="text-sm font-semibold text-slate-800">
                            Regras de envio
                        </p>

                        <ul className="
                            mt-2 space-y-1 text-xs text-slate-500
                        ">
                            <li>• Tamanho máximo de 15 MB por arquivo.</li>
                            <li>• Formatos permitidos: PDF, JPG, PNG, WEBP, DOCX e XLSX.</li>
                            <li>• Limite de 3 arquivos por categoria, exceto Holerite (5).</li>
                        </ul>
                    </div>

                    {/* SELEÇÃO DE CATEGORIA */}
                    <section>
                        <label
                            htmlFor="document-category"
                            className="mb-2 block text-sm font-semibold text-slate-700"
                        >
                            Categoria do documento
                        </label>

                        <select
                            id="document-category"
                            value={selectedCategory}
                            disabled={uploading}
                            onChange={(event) => {
                                setSelectedCategory(
                                    event.target.value as TipoDocumento
                                );
                                setGeneralError(null);
                            }}
                            className="
                                w-full rounded-xl border border-slate-200
                                bg-white px-4 py-3 text-sm text-slate-700
                                outline-none transition
                                focus:border-slate-500 focus:ring-2
                                focus:ring-slate-100
                                disabled:opacity-50
                            "
                        >
                            {DOCUMENT_CATEGORIES.map((category) => {
                                const count = getCategoryCount(category.tipo);
                                const full = count >= category.limit;

                                return (
                                    <option
                                        key={category.tipo}
                                        value={category.tipo}
                                        disabled={full}
                                    >
                                        {category.label} ({count}/{category.limit})
                                        {full ? " - Limite atingido" : ""}
                                    </option>
                                );
                            })}
                        </select>

                        {selectedCategoryData && (
                            <p className="mt-2 text-xs text-slate-500">
                                {getCategoryCount(selectedCategory)}/
                                {selectedCategoryData.limit} arquivos utilizados.
                            </p>
                        )}
                    </section>

                    {/* SELEÇÃO DE ARQUIVOS */}
                    <section>
                        <div
                            onClick={() => {
                                if (!isUploadDisabled) {
                                    fileInputRef.current?.click();
                                }
                            }}
                            onDrop={handleDrop}
                            onDragOver={handleDragOver}
                            onDragLeave={handleDragLeave}
                            role="button"
                            tabIndex={isUploadDisabled ? -1 : 0}
                            onKeyDown={(event) => {
                                if (
                                    !isUploadDisabled &&
                                    (event.key === "Enter" || event.key === " ")
                                ) {
                                    event.preventDefault();
                                    fileInputRef.current?.click();
                                }
                            }}
                            className={`
            flex items-center gap-4
            rounded-2xl border-2 border-dashed
            px-4 py-5 transition-all duration-200
            ${isUploadDisabled
                                    ? "cursor-not-allowed border-slate-200 bg-slate-100 opacity-50"
                                    : isDragging
                                        ? "cursor-copy border-blue-500 bg-blue-50"
                                        : "cursor-pointer border-slate-300 bg-slate-50 hover:border-slate-500 hover:bg-slate-100"
                                }
        `}
                        >
                            <input
                                ref={fileInputRef}
                                type="file"
                                multiple
                                disabled={isUploadDisabled}
                                accept=".pdf,.jpg,.jpeg,.png,.webp,.docx,.xlsx"
                                onChange={handleSelectFiles}
                                className="hidden"
                            />

                            <div
                                className={`
                flex h-12 w-12 shrink-0 items-center
                justify-center rounded-xl bg-white shadow-sm
                ${isDragging ? "text-blue-600" : "text-slate-600"}
            `}
                            >
                                <Upload size={23} />
                            </div>

                            <div className="min-w-0 flex-1">
                                <p className="text-sm font-semibold text-slate-800">
                                    {isDragging
                                        ? "Solte os arquivos aqui"
                                        : "Adicionar documentos"}
                                </p>

                                <p className="mt-1 text-xs text-slate-500">
                                    Arraste os arquivos para cá ou clique para selecionar.
                                </p>

                                <p className="mt-1 text-[11px] text-slate-400">
                                    PDF, JPG, PNG, WEBP, DOCX e XLSX · Máximo de 15 MB por arquivo.
                                </p>
                            </div>

                            <div className="
            hidden shrink-0 rounded-lg
            border border-slate-200 bg-white
            px-3 py-2 text-xs font-medium
            text-slate-600 sm:block
        ">
                                Procurar arquivos
                            </div>
                        </div>

                        {isUploadDisabled && !uploading && (
                            <p className="mt-2 text-xs text-amber-600">
                                O limite de arquivos desta categoria foi atingido.
                            </p>
                        )}
                    </section>

                    {/* MENSAGENS */}
                    {generalError && (
                        <div className="
                            flex items-start gap-2 rounded-xl
                            border border-red-200 bg-red-50 p-3
                            text-sm text-red-700
                        ">
                            <AlertCircle size={17} className="mt-0.5 shrink-0" />
                            <p className="whitespace-pre-line">
                                {generalError}
                            </p>
                        </div>
                    )}

                    {successMessage && (
                        <div className="
                            flex items-center gap-2 rounded-xl
                            border border-emerald-200 bg-emerald-50
                            p-3 text-sm text-emerald-700
                        ">
                            <CheckCircle2 size={17} />
                            {successMessage}
                        </div>
                    )}

                    {/* FILA DE ARQUIVOS */}
                    <section>
                        <div className="mb-3 flex items-center justify-between">
                            <h3 className="text-sm font-semibold text-slate-800">
                                Arquivos selecionados
                            </h3>

                            <span className="text-xs text-slate-400">
                                {pendingDocuments.length} arquivos
                            </span>
                        </div>

                        {pendingDocuments.length === 0 ? (
                            <div className="
                                flex flex-col items-center
                                justify-center rounded-xl
                                border border-slate-200
                                px-5 py-8 text-center
                            ">
                                <FileText size={25} className="text-slate-300" />

                                <p className="mt-2 text-sm text-slate-500">
                                    Nenhum arquivo selecionado.
                                </p>
                            </div>
                        ) : (
                            <div className="
                                divide-y divide-slate-100
                                rounded-xl
                                border border-slate-200
                            ">
                                {pendingDocuments.map((document) => {
                                    const category = DOCUMENT_CATEGORIES.find(
                                        (item) =>
                                            item.tipo === document.tipoDocumento
                                    );

                                    return (
                                        <div
                                            key={document.id}
                                            className="
                                                flex items-center gap-3
                                                px-4 py-3
                                            "
                                        >
                                            <div className="
                                                flex h-10 w-10 shrink-0
                                                items-center justify-center
                                                rounded-lg bg-slate-100
                                                text-slate-600
                                            ">
                                                <FileText size={19} />
                                            </div>

                                            <div className="min-w-0 flex-1">
                                                <p className="truncate text-sm font-medium text-slate-800">
                                                    {document.file.name}
                                                </p>

                                                <p className="mt-0.5 text-xs text-slate-400">
                                                    {category?.label} · {formatFileSize(document.file.size)}
                                                </p>

                                                {document.error && (
                                                    <p className="mt-1 text-xs text-red-600">
                                                        {document.error}
                                                    </p>
                                                )}
                                            </div>


                                            <div className="flex shrink-0 items-center gap-2">
                                                <DocumentPreview file={document.file} />

                                                {document.status === "PENDENTE" && (
                                                    <span className="text-xs text-slate-400">
                                                        Pendente
                                                    </span>
                                                )}

                                                {document.status === "ENVIANDO" && (
                                                    <span className="
            flex items-center gap-1
            text-xs text-blue-600
        ">
                                                        <LoaderCircle
                                                            size={15}
                                                            className="animate-spin"
                                                        />
                                                        Enviando
                                                    </span>
                                                )}

                                                {document.status === "CONCLUIDO" && (
                                                    <CheckCircle2
                                                        size={18}
                                                        className="text-emerald-600"
                                                    />
                                                )}

                                                {document.status === "ERRO" && (
                                                    <AlertCircle
                                                        size={18}
                                                        className="text-red-500"
                                                    />
                                                )}

                                                <button
                                                    type="button"
                                                    disabled={
                                                        uploading ||
                                                        document.status === "CONCLUIDO"
                                                    }
                                                    onClick={() => handleRemoveFile(document.id)}
                                                    className="
            rounded-lg p-2
            text-slate-400
            transition hover:bg-red-50
            hover:text-red-500
            disabled:cursor-not-allowed
            disabled:opacity-30
        "
                                                    title="Remover arquivo"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>

                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </section>
                </main>

                {/* RODAPÉ */}
                <footer className="
                    flex shrink-0 flex-col-reverse
                    justify-between gap-3 border-t
                    border-slate-200 bg-white
                    px-6 py-4 sm:flex-row
                ">
                    <button
                        type="button"
                        onClick={handleClose}
                        disabled={uploading}
                        className="
                            rounded-xl border border-slate-200
                            px-5 py-2.5 text-sm font-medium
                            text-slate-600 transition
                            hover:bg-slate-50
                            disabled:opacity-40
                        "
                    >
                        Fechar
                    </button>

                    <button
                        type="button"
                        onClick={handleUpload}
                        disabled={
                            uploading ||
                            !pendingDocuments.some(
                                (document) =>
                                    document.status === "PENDENTE" ||
                                    document.status === "ERRO"
                            )
                        }
                        className="
                            flex items-center justify-center gap-2
                            rounded-xl bg-black px-5 py-2.5
                            text-sm font-medium text-white
                            transition hover:bg-slate-800
                            disabled:cursor-not-allowed
                            disabled:opacity-40
                        "
                    >
                        {uploading ? (
                            <>
                                <LoaderCircle
                                    size={17}
                                    className="animate-spin"
                                />
                                Enviando arquivos...
                            </>
                        ) : (
                            <>
                                <Upload size={16} />
                                Enviar documentos
                            </>
                        )}
                    </button>
                </footer>
            </div>
        </div>
    );
}
