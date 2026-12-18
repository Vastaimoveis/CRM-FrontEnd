import {
    createContext,
    useCallback,
    useContext,
    useMemo,
    useRef,
    useState,
    type ReactNode,
} from "react";
import type { Lead, LeadPorCorretor, OpportunityColumns, OpportunityStatus } from "@/shared/types/LeadType";
import { createInitialOpportunityColumns, LeadStatus } from "@/shared/types/LeadType";
import { useAuth } from "../Auth/AuthProvider";
import type { UpdateLeadDto } from "@/services/leads/types/leads";
import { useToast } from "../Toast/ToastProvider";
import { useFunnel } from "../Funnel/FunnelProvider";
import { getApiErrorMessage } from "@/shared/utils/getApiErrorResponse";
import type { LeadFilters } from "@/shared/types/filterTypes";
import { useLeadQueries } from "../../hooks/leads/useLeadsQueries";
import { useLeadMutations } from "../../hooks/leads/useLeadsMutation";
import { getLeadsPorCorretor } from "@/services/leads/leadsService";


export interface LeadContextType {
    leads: Lead[];
    loading: boolean;

    filters: LeadFilters;
    setFilters: React.Dispatch<React.SetStateAction<LeadFilters>>
    totalPages: number;
    opportunities: Lead[];
    leadsPorCorretor: LeadPorCorretor[];
    loadingLeadsPorCorretor: boolean;
    markLeadAsHavingNotes: (leadId: string) => void;
    fetchLeadsPorCorretor: (startDate?: string | null, endDate?: string | null) => Promise<void>;
    fetchFilteredLeads: (filters: LeadFilters) => Promise<void | null>;

    updateFilters: (partial: Partial<LeadFilters>) => void;

    fetchOportunidade: () => Promise<void>;
    updateLeadStatus: (
        id: string,
        status: LeadStatus
    ) => Promise<Lead | null>;

    patchLeadStatus: (
        leadId: string,
        status: LeadStatus
    ) => Promise<Lead | null>

    patchLeadCorretor: (id: string, userId: string) => Promise<Lead | null>

    opportunityColumns: OpportunityColumns;

    fetchOpportunityColumns: () => Promise<void>;

    loadMoreOpportunities: (
        status: OpportunityStatus
    ) => Promise<void>;

    deleteLead: (id: string) => Promise<boolean>;
    handleEdit: (id: string, data: UpdateLeadDto) => Promise<boolean>;
    handleDateChange(start: string | null, end: string | null): void;

    searchLeads: (filters: LeadFilters) => Promise<Lead[]>;
}

const LeadContext =
    createContext<LeadContextType | null>(null);

export function LeadProvider({ children }: { children: ReactNode }) {
    const [leads, setLeads] = useState<Lead[]>([]);
    const [totalPages, setTotalPages] = useState<number>(0);
    const [loading, setLoading] = useState(false);
    const { requestUser } = useAuth();
    const { showToast } = useToast();
    const { fetchCountLeads } = useFunnel();
    const [opportunities, setOpportunities] = useState<Lead[]>([]);
    const [filters, setFilters] = useState<LeadFilters>({
        search: "",
        status: null,
        startDate: null,
        endDate: null,
        page: 0,
        userId: null
    }
    );
    const [leadsPorCorretor, setLeadsPorCorretor] =
        useState<LeadPorCorretor[]>([]);

    const [loadingLeadsPorCorretor, setLoadingLeadsPorCorretor] =
        useState(false);
    const updateFilters = useCallback(
        (partial: Partial<LeadFilters>) => {
            setFilters((prev) => ({
                ...prev,
                ...partial
            }));
        },
        []
    );

    const handleError = useCallback(
        (error: unknown) => {
            showToast(
                getApiErrorMessage(error),
                "error"
            );

            console.error(error);
        },
        [showToast]
    );

    const {
        runFetchFilteredLeads,
        runFetchOportunidade,
        runFetchOpportunityStatus
    } = useLeadQueries();


    const {
        runDeleteLead,
        runHandleEdit,
        runPatchLeadCorretor,
        runPatchLeadStatus,
        runUpdateLeadStatus
    } = useLeadMutations();

    const [opportunityColumns, setOpportunityColumns] =
        useState<OpportunityColumns>(createInitialOpportunityColumns);

    const opportunityRequestIds = useRef<
        Record<OpportunityStatus, number>
    >({
        [LeadStatus.ATENDIMENTO]: 0,
        [LeadStatus.AGUARDANDO]: 0,
        [LeadStatus.VISITA]: 0,
        [LeadStatus.NEGOCIACAO]: 0,
        [LeadStatus.VENDA]: 0,
    });

    const opportunityRequestsInProgress = useRef<
        Record<OpportunityStatus, boolean>
    >({
        [LeadStatus.ATENDIMENTO]: false,
        [LeadStatus.AGUARDANDO]: false,
        [LeadStatus.VISITA]: false,
        [LeadStatus.NEGOCIACAO]: false,
        [LeadStatus.VENDA]: false,
    });


    const fetchOpportunityColumns = useCallback(async () => {
        if (!requestUser) {
            console.warn("Usuário ainda não está disponível para buscar oportunidades.");
            return;
        }

        const statuses: OpportunityStatus[] = [
            LeadStatus.ATENDIMENTO,
            LeadStatus.AGUARDANDO,
            LeadStatus.VISITA,
            LeadStatus.NEGOCIACAO,
            LeadStatus.VENDA,
        ];

        // Inicia o carregamento independente de cada coluna.
        setOpportunityColumns((prev) => {
            const next = { ...prev };

            statuses.forEach((status) => {
                next[status] = {
                    ...prev[status],
                    leads: [],
                    page: 0,
                    totalPages: 0,
                    totalElements: 0,
                    loading: true,
                    loadingMore: false,
                };
            });

            return next;
        });

        await Promise.all(
            statuses.map(async (status) => {
                // Invalida qualquer requisição anterior dessa coluna.
                const requestId =
                    ++opportunityRequestIds.current[status];

                opportunityRequestsInProgress.current[status] = true;

                try {
                    const response = await runFetchOpportunityStatus({
                        search: "",
                        status,
                        startDate: null,
                        endDate: null,
                        page: 0,
                        userId: null,
                    });

                    // Ignora respostas antigas.
                    if (requestId !== opportunityRequestIds.current[status]) {
                        return;
                    }

                    if (!response) return;

                    setOpportunityColumns((prev) => ({
                        ...prev,
                        [status]: {
                            leads: response.content,
                            page: response.number,
                            totalPages: response.totalPages,
                            totalElements: response.totalElements,
                            loading: false,
                            loadingMore: false,
                        },
                    }));

                } catch (error) {
                    if (requestId === opportunityRequestIds.current[status]) {
                        handleError(error);
                    }
                } finally {
                    if (requestId === opportunityRequestIds.current[status]) {
                        opportunityRequestsInProgress.current[status] = false;

                        setOpportunityColumns((prev) => ({
                            ...prev,
                            [status]: {
                                ...prev[status],
                                loading: false,
                                loadingMore: false,
                            },
                        }));
                    }
                }
            })
        );
    }, [
        requestUser,
        runFetchOpportunityStatus,
        handleError,
    ]);

    const fetchOportunidade = useCallback(async () => {
        setLoading(true);

        try {
            if (!requestUser) return;
            const response = await runFetchOportunidade();
            setOpportunities(response);
        } catch (error) {
            handleError(error)
        } finally {
            setLoading(false);
        }
    },
        [handleError, runFetchOportunidade, requestUser]
    )

    const markLeadAsHavingNotes = useCallback((leadId: string) => {
        setLeads(prev =>
            prev.map(lead =>
                lead.id === leadId
                    ? { ...lead, hasNotes: true }
                    : lead
            )
        );
    }, []);

    const loadMoreOpportunities = useCallback(
        async (status: OpportunityStatus): Promise<void> => {

            const column = opportunityColumns[status];

            if (
                !requestUser ||
                !column ||
                column.loading ||
                column.loadingMore ||
                opportunityRequestsInProgress.current[status] ||
                column.page + 1 >= column.totalPages
            ) {
                return;
            }

            const nextPage = column.page + 1;

            const requestId =
                ++opportunityRequestIds.current[status];

            opportunityRequestsInProgress.current[status] = true;

            setOpportunityColumns((prev) => ({
                ...prev,
                [status]: {
                    ...prev[status],
                    loadingMore: true,
                },
            }));

            try {
                const response = await runFetchOpportunityStatus({
                    search: "",
                    status,
                    startDate: null,
                    endDate: null,
                    page: nextPage,
                    userId: null,
                });

                if (
                    !response ||
                    requestId !== opportunityRequestIds.current[status]
                ) {
                    return;
                }

                setOpportunityColumns((prev) => {
                    const currentLeads = prev[status].leads;

                    const existingIds = new Set(
                        currentLeads.map((lead) => lead.id)
                    );

                    const newLeads = response.content.filter(
                        (lead) => !existingIds.has(lead.id)
                    );

                    return {
                        ...prev,
                        [status]: {
                            leads: [...currentLeads, ...newLeads],
                            page: response.number,
                            totalPages: response.totalPages,
                            totalElements: response.totalElements,
                            loading: false,
                            loadingMore: false,
                        },
                    };
                });

            } catch (error) {
                if (requestId === opportunityRequestIds.current[status]) {
                    handleError(error);
                }
            } finally {
                if (requestId === opportunityRequestIds.current[status]) {
                    opportunityRequestsInProgress.current[status] = false;

                    setOpportunityColumns((prev) => ({
                        ...prev,
                        [status]: {
                            ...prev[status],
                            loadingMore: false,
                        },
                    }));
                }
            }
        },
        [
            opportunityColumns,
            requestUser,
            runFetchOpportunityStatus,
            handleError,
        ]
    );

    const fetchFilteredLeads = useCallback(
        async (filter: LeadFilters) => {
            setLoading(true);

            try {
                const response = await runFetchFilteredLeads(filter);

                if (!response) return;

                setTotalPages(response.totalPages);
                setLeads(response.content);
            } catch (error: unknown) {
                handleError(error);
            } finally {
                setLoading(false);
            }
        },
        [runFetchFilteredLeads, handleError]
    );

    const updateLeadStatus = useCallback(
        async (id: string, status: LeadStatus
        ) => {
            setLoading(true);
            try {
                const updated =
                    await runUpdateLeadStatus(id, status)
                await fetchFilteredLeads(filters);
                await fetchCountLeads();
                return updated
            } catch (error) {
                handleError(error)
                return null;
            } finally {
                setLoading(false)
            }
        },
        [
            filters,
            fetchFilteredLeads,
            runUpdateLeadStatus,
            fetchCountLeads,
            handleError
        ]
    )

    const patchLeadStatus = useCallback(
        async (id: string, status: LeadStatus) => {
            try {
                const patched = await runPatchLeadStatus(id, status);

                if (!patched) return null;

                if (status === LeadStatus.ENCERRADO) {
                    setLeads(prev => prev.filter(lead => lead.id !== id));
                } else {
                    setLeads(prev =>
                        prev.map(lead =>
                            lead.id === id ? patched : lead
                        )
                    );
                }

                await fetchCountLeads();

                return patched;
            } catch (error: unknown) {
                handleError(error);
                return null;
            }
        },
        [runPatchLeadStatus, fetchCountLeads, handleError]
    );

    const fetchLeadsPorCorretor = useCallback(
        async (
            startDate?: string | null,
            endDate?: string | null
        ) => {
            setLoadingLeadsPorCorretor(true);

            try {
                const response = await getLeadsPorCorretor(
                    startDate,
                    endDate
                );

                setLeadsPorCorretor(response);

            } catch (error) {
                handleError(error);

            } finally {
                setLoadingLeadsPorCorretor(false);
            }
        },
        [handleError]
    );

    const patchLeadCorretor = useCallback(
        async (leadId: string, userId: string) => {
            try {
                const patched = await runPatchLeadCorretor(leadId, userId);
                await fetchFilteredLeads(filters);

                setLeads(prev =>
                    prev.map(lead =>
                        lead.id === leadId ? patched : lead
                    )
                );

                return patched;
            } catch (error: unknown) {
                handleError(error);
                return null;
            }
        },
        [runPatchLeadCorretor, handleError, filters, fetchFilteredLeads]
    );

    const deleteLead = useCallback(async (
        id: string
    ): Promise<boolean> => {
        try {
            await runDeleteLead(id);

            setLeads(prev =>
                prev.filter(lead => lead.id !== id)
            );

            await fetchCountLeads();

            return true;
        } catch (error) {
            handleError(error);
            return false;
        }
    }, [runDeleteLead, fetchCountLeads, handleError]);
    const handleDateChange = useCallback(
        (start: string | null,
            end: string | null
        ) => {
            updateFilters(
                {
                    startDate: start,
                    endDate: end,
                    page: 0,
                }
            )
        },
        [updateFilters]
    )

    const handleEdit = useCallback(async (
        id: string,
        data: UpdateLeadDto
    ): Promise<boolean> => {
        try {
            const updatedLead = await runHandleEdit(id, data);

            setLeads(prev =>
                prev.map(lead =>
                    lead.id === id ? updatedLead : lead
                )
            );

            return true;
        } catch (error) {
            handleError(error);
            return false;
        }
    }, [runHandleEdit, handleError]);

    const searchLeads = useCallback(
        async (filter: LeadFilters): Promise<Lead[]> => {
            try {
                const response = await runFetchFilteredLeads(filter);

                return response?.content ?? [];
            } catch (error) {
                handleError(error);
                return [];
            }
        },
        [runFetchFilteredLeads, handleError]
    );

    const value = useMemo<LeadContextType>(() => (
        {
            leads,
            loading,
            filters,
            setFilters,
            totalPages,

            opportunities,
            fetchOportunidade,

            opportunityColumns,
            fetchOpportunityColumns,
            loadMoreOpportunities,

            leadsPorCorretor,
            loadingLeadsPorCorretor,
            fetchLeadsPorCorretor,
            markLeadAsHavingNotes,
            fetchFilteredLeads,
            updateFilters,
            updateLeadStatus,
            patchLeadStatus,
            patchLeadCorretor,
            deleteLead,
            handleEdit,
            handleDateChange,
            searchLeads,

        }
    ), [
        leads,
        loading,
        filters,
        totalPages,
        opportunities,
        fetchOportunidade,
        opportunityColumns,
        fetchOpportunityColumns,
        loadMoreOpportunities,
        leadsPorCorretor,
        loadingLeadsPorCorretor,
        markLeadAsHavingNotes,
        fetchLeadsPorCorretor,
        fetchFilteredLeads,
        updateFilters,
        updateLeadStatus,
        patchLeadStatus,
        patchLeadCorretor,
        deleteLead,
        handleEdit,
        handleDateChange,
        searchLeads,
    ]);

    return (
        <LeadContext.Provider
            value={value}
        >
            {children}
        </LeadContext.Provider>
    );
}

export function useLeads() {
    const context = useContext(LeadContext);
    if (!context) {
        throw new Error("useLeads deve ser usado dentro de LeadProvider");
    }
    return context;
}

