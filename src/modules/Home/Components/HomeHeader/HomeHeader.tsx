
import { useAuth } from "@/app/providers/Auth/AuthProvider";
import { useRole } from "@/app/providers/Role/RoleProvider";
import { PermissionName } from "@/services/permission/permissionTypes";

import AlertaAtrasados from "@/shared/components/AlertAtrasados/AlertAtrasados";
import { Can } from "@/shared/components/Can";

import { useNavigate } from "react-router-dom";

interface HomeHeaderProps {
    onOpenLeadModal: () => void;
}

export default function HomeHeader({
    onOpenLeadModal
}: HomeHeaderProps) {

    const navigate = useNavigate();
    const { user } = useAuth();
    const { hasPermission } = useRole();

    const primeiroNome = user?.nome?.split(" ")[0] ?? "";

    function handleViewOverdue() {
        navigate("/follow");
    }

    return (
        <section
            className="
                flex flex-col
                items-start justify-between
                gap-4 
                pr-25
            "
            >
            <div className="flex flex-row w-full justify-between  ">
                <div>
                    <h1 className="text-3xl font-bold">
                        Olá, {primeiroNome}!
                    </h1>
                    {!hasPermission ?
                        <p className="text-lg font-semibold">Visão geral do seu desempenho</p> :
                        <p className="text-lg font-semibold">Visão geral do desempenho dos seus corretores</p>}
                </div>

                <Can permission={PermissionName.LEAD_CREATE}>
                    <button
                        type="button"
                        onClick={onOpenLeadModal}
                        className="
                            w-50 rounded-lg
                            bg-black px-5 py-2
                            text-white shadow-md
                            transition hover:opacity-80
                        "
                    >
                        + Novo Lead
                    </button>
                </Can>
            </div>

            <AlertaAtrasados
                onViewOverdue={handleViewOverdue}
            />

        </section>
    );
}
