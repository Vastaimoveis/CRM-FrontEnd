import { type Lead, LeadStatus } from "@/shared/types/LeadType";
import { memo } from "react";
import capitalizeWords from "@/shared/utils/capitalizeWords";
import { Trash2, SquarePen, Send } from "lucide-react";
import { PermissionName } from "@/services/permission/permissionTypes";
import { Can } from "@/shared/components/Can";
import Loading from "@/services/Loading/loading";

interface LeadsTableProps {
    leads: Lead[];
    onOpenNotes: ((lead: Lead) => void) | undefined;
    loading: boolean;
    patchLeadStatus: ((id: string, status: LeadStatus) => void) | undefined;
    onSend: ((lead: Lead) => void) | undefined;
    onDelete: ((id: string) => void) | undefined;
    onEdit: ((lead: Lead) => void) | undefined;
}

function LeadsTable({
    leads,
    onOpenNotes,
    loading,
    patchLeadStatus,
    onSend,
    onEdit,
    onDelete
}: LeadsTableProps) {

    if (loading) {
        return <Loading message="Buscando leads..." />;
    }

    if (!leads.length) {
        return (
            <div className="py-6 text-center text-gray-400">
                Nenhum lead encontrado.
            </div>
        );
    }

    return (
        <table className="
    w-full min-w-262.5
    border-collapse text-sm
">
            <thead>
                <tr className="
        border-b border-slate-200
        text-left text-slate-700
    ">
                    <th className="whitespace-nowrap py-3 pr-4">Nome</th>
                    <th className="whitespace-nowrap px-3">Email</th>
                    <th className="whitespace-nowrap px-3">Telefone</th>
                    <th className="whitespace-nowrap px-3">Status</th>
                    <th className="whitespace-nowrap px-3">Anotação</th>
                    <th className="whitespace-nowrap px-3">Data de Criação</th>
                    <th className="whitespace-nowrap px-3 text-center">Ações</th>
                </tr>
            </thead>

            <tbody>
                {leads.map((lead) => (
                    <tr
                        key={lead.id}
                        className="
        border-b border-slate-200
        transition-colors hover:bg-slate-50
    "
                    >
                        <td className="whitespace-nowrap py-3 pr-4">
                            {capitalizeWords(lead.nome)}
                        </td>

                        <td className="whitespace-nowrap px-3">
                            {lead.email || "Sem email"}
                        </td>

                        <td className="whitespace-nowrap px-3">
                            {lead.telefone}
                        </td>
                        <td className="whitespace-nowrap px-3">
                            <select
                                value={lead.status}
                                onChange={(e) => {
                                    const value = e.target.value as LeadStatus;
                                    patchLeadStatus ?
                                        patchLeadStatus(
                                            lead.id,
                                            value
                                        ) : null
                                }
                                }
                                className="border rounded-md px-2 py-1"
                            >
                                {Object.values(LeadStatus).map((status) => (
                                    <option key={status} value={status}>
                                        {status}
                                    </option>
                                ))}
                            </select>
                        </td>
                        <td className="whitespace-nowrap px-3">

                            <button
                                className={`${lead.hasNotes ? "bg-green-700" : "bg-black"}  text-white font-semibold px-3 py-2 rounded-full`}
                                onClick={() =>
                                    onOpenNotes ?
                                        onOpenNotes(lead) : null}
                            >
                                {lead.hasNotes ? "Visualizar notas" : "adicionar nota"}
                            </button>
                        </td>
                        <td className="whitespace-nowrap px-3">
                            {new Date(lead.createdAt).toLocaleDateString("pt-BR")}
                        </td>
                        <td className="whitespace-nowrap px-3">
                            <div className="flex items-center justify-center">
                                <button
                                    onClick={() =>
                                        onEdit ?
                                            onEdit(lead) : null}
                                    className="p-2 rounded-lg hover:bg-blue-100 transition"
                                    title="Editar Lead"
                                >
                                    <SquarePen size={18}
                                        className="text-blue-600" />
                                </button>

                                <Can permission={PermissionName.LEAD_ASSIGN}>
                                    <div className="flex ">
                                        <button onClick={() => {
                                            onSend ?
                                                onSend(lead) : null
                                        }}
                                            className="p-2 rounded-lg hover:bg-green-100 transition">
                                            <Send size={18} className="text-green-800" />
                                        </button>


                                        <button
                                            onClick={() => {
                                                onDelete ?
                                                    onDelete(lead.id) : null
                                            }}
                                            className="p-2 rounded-lg hover:bg-red-100 transition"
                                            title="Excluir Lead"
                                        >
                                            <Trash2 size={18}
                                                className="text-red-600" />
                                        </button>
                                    </div>
                                </Can>
                            </div>
                        </td>
                    </tr>
                ))}

            </tbody>
        </table>
    );
}

export default memo(LeadsTable);