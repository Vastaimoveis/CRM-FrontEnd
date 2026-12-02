
import { useEffect, useState } from "react";

import { useFunnel } from "@/app/providers/Funnel/FunnelProvider";
import { useAuth } from "@/app/providers/Auth/AuthProvider";
import { useFollowUp } from "@/app/providers/FollowUp/FollowUpProvider";
import { useLeads } from "@/app/providers/Lead/LeadProvider";

import { PermissionName } from "@/services/permission/permissionTypes";
import { Can } from "@/shared/components/Can";

import LeadModal from "@/modules/funil/components/LeadModal";

import HomeFollowBoard from "../Components/HomeFollowBoard/HomeFollowBoard";
import HomeFunnel from "../Components/HomeFunnel/HomeFunnel";
import HomeHeader from "../Components/HomeHeader/HomeHeader";
import HomeStats from "../Components/HomeStats/HomeStats";
import HomeLeadsByBroker from "../Components/HomeLeadsByBroker/HomeLeadsByBroker";

export default function HomeMainPage() {
    const { countLeads, createLead } = useFunnel();

    const {
        fetchLeadsPorCorretor,
        leadsPorCorretor,
        loadingLeadsPorCorretor,
    } = useLeads();

    const { user } = useAuth();
    const { fetchStatusCounts } = useFollowUp();

    const [modalOpen, setModalOpen] = useState(false);

    const [leadStartDate, setLeadStartDate] =
        useState<string | null>(null);

    const [leadEndDate, setLeadEndDate] =
        useState<string | null>(null);

    useEffect(() => {
        if (!user) return;

        void fetchStatusCounts();

        void fetchLeadsPorCorretor(
            leadStartDate,
            leadEndDate
        );

    }, [
        user,
        fetchStatusCounts,
        fetchLeadsPorCorretor,
        leadStartDate,
        leadEndDate
    ]);
    return (
        <section className="
            min-h-screen w-full rounded-2xl
            bg-[#F8FAFC] text-slate-900
            px-4 py-5
            sm:px-6 sm:py-6
            lg:px-8
        ">
            <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-5">

                <HomeHeader
                    onOpenLeadModal={() => setModalOpen(true)}
                />

                <HomeStats />

                <section className="flex flex-col gap-5">
                    <div className="
                        grid grid-cols-1 gap-5
                        xl:grid-cols-[minmax(0,1fr)_minmax(320px,420px)]
                        2xl:grid-cols-[minmax(0,1fr)_minmax(360px,460px)]
                    ">
                        <div className="min-w-0 w-full">
                            <HomeFollowBoard />
                        </div>

                        <div className="min-w-0 w-full">
                            {countLeads && (
                                <HomeFunnel data={countLeads} />
                            )}
                        </div>
                    </div>

                    <Can permission={PermissionName.LEAD_ASSIGN}>
                        <HomeLeadsByBroker
                            data={leadsPorCorretor}
                            loading={loadingLeadsPorCorretor}
                            startDate={leadStartDate}
                            endDate={leadEndDate}
                            onDateChange={(start, end) => {
                                setLeadStartDate(start);
                                setLeadEndDate(end);
                            }}
                        />
                    </Can>
                </section>

                <Can permission={PermissionName.LEAD_CREATE}>
                    <LeadModal
                        open={modalOpen}
                        createLead={createLead}
                        onClose={() => setModalOpen(false)}
                    />
                </Can>
            </div>
        </section>
    );
}
