import { Eye, FileText } from "lucide-react";
import { useEffect, useState } from "react";
import { formatFileSize } from "./DocumentTypes/useFormatFileSize";

interface DocumentPreviewProps {
    file: File;
}

export function DocumentPreview({ file }: DocumentPreviewProps) {
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);

    const isImage = file.type.startsWith("image/");
    const isPdf = file.type === "application/pdf";
    const canPreview = isImage || isPdf;

    useEffect(() => {
        if (!canPreview) {
            setPreviewUrl(null);
            return;
        }

        const url = URL.createObjectURL(file);
        setPreviewUrl(url);

        return () => {
            URL.revokeObjectURL(url);
        };
    }, [file, canPreview]);

    return (
        <div className="group/preview relative shrink-0">
            <button
                type="button"
                className="
                    flex items-center gap-1.5 rounded-lg
                    px-2.5 py-2 text-xs font-medium
                    text-slate-500 transition
                    hover:bg-slate-100 hover:text-slate-800
                    focus:outline-none focus:ring-2
                    focus:ring-slate-300
                "
            >
                <Eye size={15} />
                Visualizar
            </button>

            <div className="
                invisible pointer-events-none absolute
                bottom-full right-0 z-50 mb-2
                w-[min(340px,75vw)] origin-bottom-right
                rounded-xl border border-slate-200
                bg-white p-2 opacity-0 shadow-2xl
                transition-all duration-150
                group-hover/preview:visible
                group-hover/preview:pointer-events-auto
                group-hover/preview:opacity-100
                group-focus-within/preview:visible
                group-focus-within/preview:pointer-events-auto
                group-focus-within/preview:opacity-100
            ">
                <div className="
                    mb-2 flex items-center gap-2
                    border-b border-slate-100 px-2 pb-2
                ">
                    <FileText size={15} className="shrink-0 text-slate-500" />

                    <p className="truncate text-xs font-semibold text-slate-700">
                        {file.name}
                    </p>
                </div>

                {canPreview && previewUrl ? (
                    isImage ? (
                        <div className="
                            flex max-h-62.5 items-center
                            justify-center overflow-hidden
                            rounded-lg bg-slate-100
                        ">
                            <img
                                src={previewUrl}
                                alt={`Pré-visualização de ${file.name}`}
                                className="
                                    max-h-62.5 max-w-full
                                    object-contain
                                "
                            />
                        </div>
                    ) : (
                        <iframe
                            src={previewUrl}
                            title={`Pré-visualização de ${file.name}`}
                            className="
                                h-62.5 w-full rounded-lg
                                border border-slate-100
                            "
                        />
                    )
                ) : (
                    <div className="
                        flex h-37.5 flex-col
                        items-center justify-center
                        gap-2 rounded-lg bg-slate-50
                        px-4 text-center
                    ">
                        <FileText size={30} className="text-slate-400" />

                        <p className="text-xs font-medium text-slate-600">
                            Pré-visualização indisponível
                        </p>

                        <p className="text-[11px] text-slate-400">
                            Este formato não pode ser exibido diretamente no navegador.
                        </p>
                    </div>
                )}

                <p className="mt-2 px-1 text-[11px] text-slate-400">
                    {formatFileSize(file.size)}
                </p>
            </div>
        </div>
    );
}
