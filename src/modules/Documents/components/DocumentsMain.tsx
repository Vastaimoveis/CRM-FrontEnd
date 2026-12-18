
import { useEffect, useMemo, useRef, useState } from "react";
import {
    Search,
    FolderPlus,
    Folder,
    FileText,
    Users,
} from "lucide-react";

import ConfigureFolderModal from "./DocumentFolderModal/ConfigureFolderModal";
import CreateFolderModal from "./CreateFolder/CreateFolderModal";


import {
    Perfil,
    type LeadSummary,
    type LeadPackageRequest,
    type LeadPackageResponse,
} from "@/services/document/Type/documentTypes";

import { useDocuments } from "@/app/providers/Document/DocumentProvider";
import { useRole } from "@/app/providers/Role/RoleProvider";
import { PermissionName } from "@/services/permission/permissionTypes";

export default function DocumentsMain() {
    const {
        packages,
        packagesLoading,
        packagesError,
        documents,
        loading,

        fetchPackages,
        fetchPackageByLead,
        fetchDocuments,
        createPackage,
        deletePackage,
        clearDocuments
    } = useDocuments();
    const [search, setSearch] = useState("");
    const { hasPermission } = useRole();

    const canDeletePackage = hasPermission(PermissionName.PACKAGE_DELETE);

    const [deletingPackage, setDeletingPackage] = useState(false);
    const [selectedFolder, setSelectedFolder] =
        useState<LeadPackageResponse | null>(null);

    const [documentsError, setDocumentsError] = useState<string | null>(null);

    const [createModalOpen, setCreateModalOpen] = useState(false);
    const [configureModalOpen, setConfigureModalOpen] = useState(false);

    const [selectedLead, setSelectedLead] = useState<LeadSummary | null>(null);
    const [creatingFolder, setCreatingFolder] = useState(false);


    const requestId = useRef(0);

    const perfis = Object.values(Perfil);

    // =========================================================
    // RESUMOS
    // =========================================================

    const totalDocuments = useMemo(
        () =>
            packages.reduce(
                (total, folder) => total + (folder.totalDocumentos ?? 0),
                0
            ),
        [packages]
    );

    const totalLeadsWithDocuments = packages.filter(
        (folder) => (folder.totalDocumentos ?? 0) > 0
    ).length;

    // =========================================================
    // BUSCAR PASTAS
    // =========================================================

    useEffect(() => {
        void fetchPackages();
    }, [fetchPackages]);

    // =========================================================
    // FILTRAR PASTAS
    // =========================================================

    const filteredFolders = useMemo(() => {
        const normalizedSearch = search.trim().toLowerCase();

        if (!normalizedSearch) return packages;

        return packages.filter((folder) =>
            [
                folder.leadNome,
                folder.corretorNome,
                folder.nome,
                folder.empreendimento,
            ].some((value) =>
                value?.toLowerCase().includes(normalizedSearch)
            )
        );
    }, [packages, search]);

    // =========================================================
    // SELECIONAR LEAD
    // Utilizado quando o usuário seleciona um Lead para
    // consultar ou criar sua pasta.
    // =========================================================

    const handleSelectLead = async (lead: LeadSummary) => {
        const currentRequest = ++requestId.current;

        setSelectedLead(lead);
        setSelectedFolder(null);
        setDocumentsError(null);

        setCreateModalOpen(false);
        setConfigureModalOpen(true);

        const folder = await fetchPackageByLead(lead.id);

        if (currentRequest !== requestId.current) return;

        setSelectedFolder(folder);

        if (!folder) return;

        await fetchDocuments(folder.id);
    };

    // =========================================================
    // ABRIR PASTA EXISTENTE
    // Não precisa consultar novamente a pasta pelo Lead.
    // =========================================================

    const handleSelectFolder = async (folder: LeadPackageResponse) => {
        const currentRequest = ++requestId.current;

        setSelectedLead({
            id: folder.leadId,
            nome: folder.leadNome,
        } as LeadSummary);

        setSelectedFolder(folder);

        setCreateModalOpen(false);
        setConfigureModalOpen(true);

        await fetchDocuments(folder.id);

        if (currentRequest !== requestId.current) return;
    };

    // =========================================================
    // CRIAR PASTA
    // =========================================================

    const handleCreateFolder = async (data: LeadPackageRequest) => {
        setCreatingFolder(true);

        try {
            const createdFolder = await createPackage(data);

            if (!createdFolder) return;

            setSelectedFolder(createdFolder);

            await fetchPackages();
        } finally {
            setCreatingFolder(false);
        }
    };

    // =========================================================
    // ATUALIZAR DOCUMENTOS
    // =========================================================

    const handleRefreshDocuments = async () => {
        if (!selectedFolder) return;

        await fetchDocuments(selectedFolder.id);
        await fetchPackages();
    };

    // =========================================================
    // FECHAR MODAL
    // =========================================================

    const handleCloseConfigureModal = () => {
        requestId.current++;

        setConfigureModalOpen(false);
        setSelectedLead(null);
        setSelectedFolder(null);
        setDocumentsError(null);
    };

    const handleDeletePackage = async () => {
        if (!selectedFolder || !canDeletePackage || deletingPackage) return;

        const confirmed = window.confirm(
            `Deseja realmente excluir a pasta "${selectedFolder.nome}"? Essa ação não poderá ser desfeita.`
        );

        if (!confirmed) return;

        setDeletingPackage(true);

        try {
            const success = await deletePackage(selectedFolder.id);

            if (!success) return;

            clearDocuments();

            setSelectedFolder(null);
            setSelectedLead(null);
            setConfigureModalOpen(false);
        } finally {
            setDeletingPackage(false);
        }
    };

    // =========================================================
    // RENDERIZAÇÃO
    // =========================================================

    return (
        <div className="
            mx-auto flex w-full max-w-[1600px]
            flex-col gap-2
        ">

            {/* CABEÇALHO */}
            <header className="flex flex-col gap-1">
                <h1 className="text-2xl font-semibold text-slate-900">
                    Documentação
                </h1>

                <p className="text-sm text-slate-500">
                    Gerencie as pastas e documentos vinculados aos seus Leads.
                </p>
            </header>

            {/* RESUMO */}
            <section className="
                grid grid-cols-1 gap-4
                sm:grid-cols-2 xl:grid-cols-3
            ">

                {/* PASTAS */}
                <div className="
                    flex items-center justify-between
                    rounded-2xl border border-slate-200
                    bg-white p-5 shadow-sm
                ">
                    <div>
                        <p className="text-sm font-medium text-slate-500">
                            Pastas cadastradas
                        </p>

                        <p className="
                            mt-2 text-3xl font-semibold
                            tracking-tight text-slate-900
                        ">
                            {packagesLoading ? "—" : packages.length}
                        </p>
                    </div>

                    <div className="
                        flex h-11 w-11 items-center justify-center
                        rounded-xl bg-slate-100 text-slate-700
                    ">
                        <Folder size={22} />
                    </div>
                </div>

                {/* DOCUMENTOS */}
                <div className="
                    flex items-center justify-between
                    rounded-2xl border border-slate-200
                    bg-white p-5 shadow-sm
                ">
                    <div>
                        <p className="text-sm font-medium text-slate-500">
                            Documentos armazenados
                        </p>

                        <p className="
                            mt-2 text-3xl font-semibold
                            tracking-tight text-slate-900
                        ">
                            {packagesLoading ? "—" : totalDocuments}
                        </p>
                    </div>

                    <div className="
                        flex h-11 w-11 items-center justify-center
                        rounded-xl bg-slate-100 text-slate-700
                    ">
                        <FileText size={22} />
                    </div>
                </div>

                {/* LEADS */}
                <div className="
                    flex items-center justify-between
                    rounded-2xl border border-slate-200
                    bg-white p-5 shadow-sm
                    sm:col-span-2 xl:col-span-1
                ">
                    <div>
                        <p className="text-sm font-medium text-slate-500">
                            Leads com documentação
                        </p>

                        <p className="
                            mt-2 text-3xl font-semibold
                            tracking-tight text-slate-900
                        ">
                            {packagesLoading ? "—" : totalLeadsWithDocuments}
                        </p>
                    </div>

                    <div className="
                        flex h-11 w-11 items-center justify-center
                        rounded-xl bg-slate-100 text-slate-700
                    ">
                        <Users size={22} />
                    </div>
                </div>

            </section>

            {/* CONTEÚDO PRINCIPAL */}
            <section className="
                flex min-w-0 flex-col
                rounded-2xl border border-slate-200
                bg-white p-4 shadow-sm
                sm:p-6
            ">

                {/* CABEÇALHO DA TABELA */}
                <div className="
                    mb-5 flex flex-col gap-4
                    lg:flex-row lg:items-center
                    lg:justify-between
                ">

                    <div>
                        <h2 className="font-semibold text-slate-800">
                            Pastas de documentação
                        </h2>

                        <p className="mt-1 text-xs text-slate-500">
                            Consulte os Leads que possuem pastas cadastradas.
                        </p>
                    </div>

                    <div className="
                        flex flex-col gap-2
                        sm:flex-row sm:items-center
                    ">

                        {/* PESQUISA */}
                        <div className="
                            flex h-10 w-full items-center gap-2
                            rounded-xl border border-slate-200
                            bg-white px-3
                            transition-colors
                            focus-within:border-slate-400
                            sm:w-72
                        ">
                            <Search
                                size={17}
                                className="shrink-0 text-slate-400"
                            />

                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Buscar Lead..."
                                className="
                                    w-full bg-transparent
                                    text-sm text-slate-700
                                    outline-none
                                    placeholder:text-slate-400
                                "
                            />
                        </div>

                        {/* CRIAR PASTA */}
                        <button
                            type="button"
                            onClick={() => setCreateModalOpen(true)}
                            className="
                                flex h-10 items-center justify-center
                                gap-2 rounded-xl bg-black px-4
                                text-sm font-medium text-white
                                shadow-sm transition-all
                                hover:bg-slate-800 active:scale-[0.98]
                            "
                        >
                            <FolderPlus size={17} />
                            Nova pasta
                        </button>

                    </div>
                </div>

                {/* TABELA */}
                <div className="
                    w-full overflow-x-auto
                    rounded-xl border border-slate-200
                ">
                    <table className="w-full min-w-187.5 text-left">

                        <thead className="bg-slate-50">
                            <tr className="
                                border-b border-slate-200
                                text-xs font-medium uppercase
                                tracking-wide text-slate-500
                            ">
                                <th className="px-5 py-4">
                                    Lead
                                </th>

                                <th className="px-5 py-4">
                                    Corretor responsável
                                </th>

                                <th className="px-5 py-4">
                                    Empreendimento
                                </th>

                                <th className="px-5 py-4 text-center">
                                    Documentos
                                </th>

                                <th className="px-5 py-4 text-right">
                                    Ações
                                </th>
                            </tr>
                        </thead>

                        <tbody>
                            {packagesLoading ? (
                                <tr>
                                    <td
                                        colSpan={5}
                                        className="px-5 py-14 text-center"
                                    >
                                        <div className="flex items-center justify-center gap-3">
                                            <div className="
                                                h-5 w-5 animate-spin rounded-full
                                                border-2 border-slate-200
                                                border-t-slate-800
                                            " />

                                            <span className="text-sm text-slate-500">
                                                Carregando pastas...
                                            </span>
                                        </div>
                                    </td>
                                </tr>
                            ) : packagesError ? (
                                <tr>
                                    <td
                                        colSpan={5}
                                        className="px-5 py-14 text-center"
                                    >
                                        <p className="text-sm text-red-600">
                                            {packagesError}
                                        </p>

                                        <button
                                            type="button"
                                            onClick={() => void fetchPackages()}
                                            className="
                                                mt-3 text-sm font-medium
                                                text-slate-700 underline
                                            "
                                        >
                                            Tentar novamente
                                        </button>
                                    </td>
                                </tr>
                            ) : filteredFolders.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan={5}
                                        className="px-5 py-14 text-center"
                                    >
                                        <div className="flex flex-col items-center gap-2">
                                            <Folder
                                                size={30}
                                                className="text-slate-300"
                                            />

                                            <p className="font-medium text-slate-600">
                                                {search.trim()
                                                    ? "Nenhuma pasta corresponde à pesquisa."
                                                    : "Nenhuma pasta encontrada."}
                                            </p>

                                            <p className="text-xs text-slate-400">
                                                {search.trim()
                                                    ? "Tente pesquisar por outro nome."
                                                    : "As pastas de documentação aparecerão aqui."}
                                            </p>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                filteredFolders.map((folder) => (
                                    <tr
                                        key={folder.id}
                                        className="
                                            border-b border-slate-100
                                            transition hover:bg-slate-50
                                        "
                                    >
                                        <td className="px-5 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="
                                                    flex h-10 w-10 shrink-0 items-center
                                                    justify-center rounded-xl bg-slate-100
                                                    text-slate-600
                                                ">
                                                    <Folder size={19} />
                                                </div>

                                                <div className="min-w-0">
                                                    <p className="
                                                        truncate text-sm
                                                        font-semibold text-slate-800
                                                    ">
                                                        {folder.leadNome}
                                                    </p>

                                                    <p className="text-xs text-slate-400">
                                                        {folder.nome}
                                                    </p>
                                                </div>
                                            </div>
                                        </td>

                                        <td className="px-5 py-4 text-sm text-slate-600">
                                            {folder.corretorNome ?? "Não informado"}
                                        </td>

                                        <td className="px-5 py-4 text-sm text-slate-600">
                                            {folder.empreendimento ?? "Não informado"}
                                        </td>

                                        <td className="px-5 py-4 text-center">
                                            <span className="
                                                rounded-full bg-slate-100
                                                px-3 py-1 text-xs font-medium
                                                text-slate-600
                                            ">
                                                {folder.totalDocumentos ?? 0}
                                            </span>
                                        </td>

                                        <td className="px-5 py-4 text-right">
                                            <button
                                                type="button"
                                                onClick={() => void handleSelectFolder(folder)}
                                                className="
                                                    rounded-lg border border-slate-200
                                                    px-3 py-2 text-xs font-medium
                                                    text-slate-700 transition
                                                    hover:bg-slate-100
                                                "
                                            >
                                                Abrir pasta
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>

                    </table>
                </div>

                {/* PAGINAÇÃO / CONTAGEM */}
                <div className="
                    mt-4 flex flex-col gap-2
                    border-t border-slate-100 pt-4
                    sm:flex-row sm:items-center
                    sm:justify-between
                ">
                    <p className="text-xs text-slate-500">
                        Exibindo {filteredFolders.length} de {packages.length} pastas
                    </p>
                </div>

            </section>

            {/* MODAL DE CRIAÇÃO */}
            <CreateFolderModal
                open={createModalOpen}
                onClose={() => setCreateModalOpen(false)}
                onConfirm={handleSelectLead}
            />

            {/* MODAL DE CONFIGURAÇÃO */}
            <ConfigureFolderModal
                open={configureModalOpen}
                lead={selectedLead}
                folder={selectedFolder}
                documents={documents}
                loading={loading}
                error={documentsError}
                perfis={perfis}
                creatingFolder={creatingFolder}
                onCreateFolder={handleCreateFolder}
                onClose={handleCloseConfigureModal}
                onRefreshDocuments={handleRefreshDocuments}
                onDeletePackage={handleDeletePackage}
                deletingPackage={deletingPackage}
            />

        </div>
    );
}
