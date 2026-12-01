
import { useAuth } from "@/app/providers/Auth/AuthProvider";
import { useRole } from "@/app/providers/Role/RoleProvider";
import { PermissionName } from "@/services/permission/permissionTypes";

import AlertaAtrasados from "@/shared/components/AlertAtrasados/AlertAtrasados";
import { Can } from "@/shared/components/Can";

import { useNavigate } from "react-router-dom";

interface HomeHeaderProps {
    onOpenLeadModal: () => void;
}

export default function HomeHeader({ onOpenLeadModal }: HomeHeaderProps) {
    const navigate = useNavigate();
    const { user } = useAuth();
    const { hasPermission } = useRole();

    const primeiroNome = user?.nome?.split(" ")[0] ?? "";

    function handleViewOverdue() {
        navigate("/follow");
    }

    return (
        <section className="flex w-full flex-col gap-4">
            <div className="
                flex w-full flex-col gap-4
                sm:flex-row sm:items-center sm:justify-between
            ">
                <div className="min-w-0">
                    <h1 className="text-2xl font-bold sm:text-3xl">
                        Olá, {primeiroNome}!
                    </h1>

                    <p className="text-sm font-semibold text-slate-600 sm:text-base">
                        {!hasPermission
                            ? "Visão geral do seu desempenho"
                            : "Visão geral do desempenho dos seus corretores"}
                    </p>
                </div>

                <Can permission={PermissionName.LEAD_CREATE}>
                    <button
                        type="button"
                        onClick={onOpenLeadModal}
                        className="
                            w-full rounded-lg bg-black
                            px-5 py-3 text-sm font-medium text-white
                            shadow-md transition hover:opacity-80
                            sm:w-auto sm:shrink-0
                        "
                    >
                        + Novo Lead
                    </button>
                </Can>
            </div>

            <AlertaAtrasados onViewOverdue={handleViewOverdue} />
        </section>
    );
}
