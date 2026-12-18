import { useRole } from "@/app/providers/Role/RoleProvider";
import type { LeadSummary, LeadPackageResponse } from "@/services/document/Type/documentTypes";
import { PermissionName } from "@/services/permission/permissionTypes";
import { Folder, UserPlus, X } from "lucide-react";

interface Props {
    lead: LeadSummary,
    folder: LeadPackageResponse | null,
    deletingPackage?: boolean;
    onDeletePackage: () => Promise<void>;
    handleAddParticipanOpen: (boolean: boolean) => void;
    onClose: () => void;
};

export default function DocumentFolderHeader({ lead, folder, handleAddParticipanOpen, onDeletePackage, deletingPackage, onClose }: Props) {
    const { hasPermission } = useRole();

    const canDeletePackage = hasPermission(PermissionName.PACKAGE_DELETE);

    return (
        <header className="
                        flex shrink-0 items-center justify-between
                        border-b border-slate-200 px-6 py-5
                    ">
            <div className="flex min-w-0 items-center gap-3">
                <div className="
                                flex h-11 w-11 shrink-0 items-center
                                justify-center rounded-xl
                                bg-slate-100 text-slate-700
                            ">
                    <Folder size={22} />
                </div>

                <div className="min-w-0">
                    <p className="text-xs font-medium text-slate-500">
                        Documentação do Lead
                    </p>

                    <h2 className="truncate text-lg font-semibold text-slate-900">
                        {lead.nome}
                    </h2>

                    {lead.telefone && (
                        <p className="text-sm text-slate-500">
                            {lead.telefone}
                        </p>
                    )}
                </div>
            </div>
            <div className="flex items-center gap-2">
                {folder && canDeletePackage && (
                    <button
                        type="button"
                        onClick={onDeletePackage}
                        disabled={deletingPackage}
                        className="
            rounded-xl border border-red-200
            px-4 py-2.5 text-sm font-medium
            text-red-600 transition
            hover:bg-red-50
            disabled:cursor-not-allowed disabled:opacity-50
        "
                    >
                        {deletingPackage ? "Excluindo..." : "Excluir pasta"}
                    </button>
                )}
                {folder && (
                    <button
                        type="button"
                        onClick={() => handleAddParticipanOpen(true)}
                        className="flex items-center gap-2 rounded-xl bg-black px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-800"
                    >
                        <UserPlus size={16} />
                        Adicionar participante
                    </button>
                )}

                <button type="button" onClick={onClose}>
                    <X size={20} />
                </button>
            </div>


        </header>
    )
}