
import { useEffect, useRef, useState } from "react";

import { useLeads } from "@/app/providers/Lead/LeadProvider";
import type { LeadFilters } from "@/shared/types/filterTypes";
import type { LeadSummary } from "@/services/document/Type/documentTypes";

export function useLeadSearch(open: boolean) {
    const { searchLeads } = useLeads();

    const [search, setSearch] = useState("");
    const [filteredLeads, setFilteredLeads] = useState<LeadSummary[]>([]);
    const [loading, setLoading] = useState(false);

    const requestId = useRef(0);

    useEffect(() => {
        if (!open) {
            requestId.current++;
            setFilteredLeads([]);
            setLoading(false);
            return;
        }

        const searchValue = search.trim();

        if (!searchValue) {
            requestId.current++;
            setFilteredLeads([]);
            setLoading(false);
            return;
        }

        const currentRequest = ++requestId.current;

        setLoading(true);

        const timeout = setTimeout(async () => {
            const filters: LeadFilters = {
                search: searchValue,
                status: null,
                startDate: null,
                endDate: null,
                page: 0,
                userId: null,
            };

            try {
                const results = await searchLeads(filters);

                if (currentRequest !== requestId.current) return;

                setFilteredLeads(results);
            } catch (error) {
                if (currentRequest !== requestId.current) return;

                console.error("Erro ao pesquisar Leads:", error);
                setFilteredLeads([]);
            } finally {
                if (currentRequest === requestId.current) {
                    setLoading(false);
                }
            }
        }, 400);

        return () => clearTimeout(timeout);
    }, [search, open, searchLeads]);

    function handleSearchChange(value: string) {
        setSearch(value);
        setFilteredLeads([]);
    }

    function resetSearch() {
        requestId.current++;

        setSearch("");
        setFilteredLeads([]);
        setLoading(false);
    }

    return {
        search,
        filteredLeads,
        loading,
        handleSearchChange,
        resetSearch,
    };
}
