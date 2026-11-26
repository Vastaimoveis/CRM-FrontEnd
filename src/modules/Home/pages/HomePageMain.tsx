
import { useEffect, useState } from "react";

import { useFunnel } from "@/app/providers/Funnel/FunnelProvider";
import { PermissionName } from "@/services/permission/permissionTypes";
import { Can } from "@/shared/components/Can";

import HomeFollowBoard from "../Components/HomeFollowBoard/HomeFollowBoard";
import HomeFunnel from "../Components/HomeFunnel/HomeFunnel";
import HomeHeader from "../Components/HomeHeader/HomeHeader";
import HomeStats from "../Components/HomeStats/HomeStats";
import LeadModal from "@/modules/funil/components/LeadModal";
import { useAuth } from "@/app/providers/Auth/AuthProvider";
import { useFollowUp } from "@/app/providers/FollowUp/FollowUpProvider";
import { useLeads } from "@/app/providers/Lead/LeadProvider";
import HomeLeadsByBroker from "../Components/HomeLeadsByBroker/HomeLeadsByBroker";

// Utilize o caminho real do LeadModal no seu projeto

export default function HomeMainPage() {

    const {
        countLeads,
        createLead
    } = useFunnel();

    const {
        fetchLeadsPorCorretor,
        leadsPorCorretor,
        loadingLeadsPorCorretor,
    } = useLeads();

    const { user } = useAuth();
    const { fetchStatusCounts } = useFollowUp();

    const [modalOpen, setModalOpen] = useState(false);
    useEffect(() => {

        if (!user) return;

        void fetchStatusCounts();

    }, [user, fetchStatusCounts]);


    useEffect(() => {
        if (!user) return;

        void fetchStatusCounts();
        void fetchLeadsPorCorretor();
    }, [user, fetchStatusCounts, fetchLeadsPorCorretor]);

    const handleOpenModal = () => {
        setModalOpen(true);
    };

    const handleCloseModal = () => {
        setModalOpen(false);
    };

    return (
        <section
            className="
                min-h-screen w-full
                bg-[#F8FAFC] rounded-2xl
                 text-slate-900
                 px-10
            "
        >
            <div className="mx-auto flex max-w-[1600px] flex-col ">

                {/* CABEÇALHO */}

                <HomeHeader
                    onOpenLeadModal={handleOpenModal}
                />

                {/* INDICADORES PRINCIPAIS */}

                <HomeStats />

                {/* ACOMPANHAMENTO */}

                <section
                    className="
                        flex flex-col
                        justify-between
                    "
                >
                    <div className="flex gap-5 py-5">

                        <div className="w-full shadow-md">
                            <HomeFollowBoard />
                        </div>


                        <div className="flex w-150 flex-col gap-5 ">
                            {countLeads && (
                                <HomeFunnel data={countLeads} />
                            )}
                        </div>
                    </div>

                    <Can permission={PermissionName.LEAD_ASSIGN}>
                        <HomeLeadsByBroker
                            data={leadsPorCorretor}
                            loading={loadingLeadsPorCorretor}
                        />
                    </Can>
                </section>



                {/* MODAL DE CRIAÇÃO */}

                <Can permission={PermissionName.LEAD_CREATE}>
                    <LeadModal
                        open={modalOpen}
                        createLead={createLead}
                        onClose={handleCloseModal}
                    />
                </Can>

            </div>
        </section>
    );
}
