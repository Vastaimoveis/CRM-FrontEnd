import type { LeadPackageResponse } from "@/services/document/Type/documentTypes";
import { Folder, FolderPlus } from "lucide-react";

interface Props {
    folder: LeadPackageResponse | null;
    handleCreateFolderOpen: (boolean: boolean) => void;
}

export default function DocumentFolderInfo({folder, handleCreateFolderOpen}: Props){
    
    return (
        <section className="shrink-0">
                            <div className="mb-2 flex items-center justify-between">
                                <div>
                                    <h3 className="text-base font-semibold text-slate-900">
                                        Informações da pasta
                                    </h3>

                                    <p className="mt-1 text-sm text-slate-500">
                                        Dados e identificação da documentação.
                                    </p>
                                </div>

                                {folder && (
                                    <span className="
                                        rounded-full bg-emerald-50
                                        px-3 py-1 text-xs font-medium
                                        text-emerald-700
                                    ">
                                        Pasta criada
                                    </span>
                                )}
                            </div>

                            {!folder ? (
                                <div className="
                                    flex flex-col items-center justify-center
                                    rounded-2xl border border-dashed
                                    border-slate-300 bg-slate-50
                                    px-6 py-8 text-center
                                ">
                                    <div className="
                                        flex h-12 w-12 items-center
                                        justify-center rounded-xl
                                        bg-white text-slate-500 shadow-sm
                                    ">
                                        <Folder size={23} />
                                    </div>

                                    <h4 className="mt-3 text-sm font-semibold text-slate-800">
                                        Este Lead ainda não possui uma pasta.
                                    </h4>

                                    <p className="mt-1 max-w-md text-sm text-slate-500">
                                        Crie uma pasta para organizar os documentos
                                        e informações deste Lead.
                                    </p>

                                    <button
                                        type="button"
                                        onClick={() => handleCreateFolderOpen(true)}
                                        className="
                                            mt-5 flex items-center gap-2
                                            rounded-xl bg-black px-5 py-2.5
                                            text-sm font-medium text-white
                                            transition hover:bg-slate-800
                                        "
                                    >
                                        <FolderPlus size={16} />
                                        Criar pasta
                                    </button>
                                </div>
                            ) : (
                                <div className="
                                    grid grid-cols-1 gap-5
                                    rounded-2xl border border-slate-200
                                    bg-slate-50/60 p-2 mt-1
                                    sm:grid-cols-3
                                ">
                                    <div>
                                        <p className="text-xs font-medium text-slate-400">
                                            Nome da pasta
                                        </p>

                                        <p className="mt-1 wrap-break-word text-sm font-semibold text-slate-800">
                                            {folder.nome}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-xs font-medium text-slate-400">
                                            Perfil
                                        </p>

                                        <p className="mt-1 text-sm font-semibold text-slate-800">
                                            {folder.perfil ?? "Não informado"}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-xs font-medium text-slate-400">
                                            Empreendimento
                                        </p>

                                        <p className="mt-1 wrap-break-word text-sm font-semibold text-slate-800">
                                            {folder.empreendimento ?? "Não informado"}
                                        </p>
                                    </div>
                                </div>
                            )}
                        </section>
    )
}