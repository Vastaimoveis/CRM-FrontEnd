
import LeadsFilter from "../components/LeadsFilter";
import LeadsPagination from "../components/LeadsPagination";
import LeadsTable from "../components/LeadsTable";

import { exportLeadsToExcel } from "../utils/exportLeadsToExcel";
import LeadsPreviewModal from "../components/LeadsPreviewModal";
import LeadsConfirmModal from "../components/LeadsConfirmModal";
import { useLeadNotes } from "@/app/providers/LeadNote/LeadNoteProvider";
import Modal from "@/shared/components/leadNotesModal";
import DatePicker from "../../../shared/components/DatePicker/DatePicker";
import LeadEditModal from "../components/LeadsEditModal";
import { useLeadsPage } from "../hooks/useLeadsPage";
import { LeadsReminderPicker } from "../components/LeadsReminderPicker";
import { useLeadReminder } from "../hooks/useLeadReminder";
import LeadChangeUserModal from "@/shared/components/leadChangeUserModal";
import { useUsers } from "@/app/providers/User/UserProvider";
import { PermissionName } from "@/services/permission/permissionTypes";
import { useRole } from "@/app/providers/Role/RoleProvider";
import { Can } from "@/shared/components/Can";
import { useLeads } from "@/app/providers/Lead/LeadProvider";
import TableLoadingOverlay from "@/shared/components/TableLoadingOverlay/TableLoadingOverlay";
import { useEffect } from "react";

export default function Leads() {
    const {
        leads,
        filters,
        sendModal,
        totalPages,
        confirmModal,
        previewType,
        searchInput,
        editingLead,
        setConfirmModal,
        setEditingLead,
        setPreviewType,
        handleClearFilters,
        handleSend,
        handleDelete,
        handleEditLead,
        handlePatchStatus,
        handleSearchChanges,
        handleStatusChanges,
        openSendModal,
        setSendModal,
        updateFilters,
    } = useLeadsPage();

    const { loading, markLeadAsHavingNotes } = useLeads();

    const {
        leadNotes,
        noteLoading,
        addNote, closeNotes,
        newNote, openNotes, saving,
        selectedLead, setNewNote
    } = useLeadNotes();

    const { users, corretores, loadCorretores } = useUsers();

    const { dateReminder,
        openReminder,
        setOpenReminder,
        savingReminder,
        onCancel,
        onSave,
        onSelect } = useLeadReminder();

    const {
        hasPermission,

    } = useRole();

    const canEdit = hasPermission(PermissionName.LEAD_EDIT);
    const canDelete = hasPermission(PermissionName.LEAD_DELETE);
    const canAssign = hasPermission(PermissionName.LEAD_ASSIGN);
    const canViewNotes = hasPermission(PermissionName.NOTE_VIEW);
    const canFilterByCorretor = hasPermission(PermissionName.LEAD_ASSIGN);
    const handleUserChange = (userId: string | null) => {
        updateFilters({
            userId,
            page: 0
        });
    };

    async function handleAddNote() {
        if (!selectedLead) return;

        const leadId = selectedLead.id;

        const success = await addNote();

        if (success) {
            markLeadAsHavingNotes(leadId);
        }
    }

    useEffect(() => {
        if (!canFilterByCorretor) return;

        void loadCorretores();
    }, [canFilterByCorretor, loadCorretores]);

    if (!hasPermission(PermissionName.LEAD_VIEW)) {
        return (
            <div className="rounded-xl bg-white p-6 shadow-sm">
                <h1 className="text-xl font-semibold text-red-600">
                    Acesso negado
                </h1>
                <p className="mt-2 text-gray-500">
                    Você não possui permissão para visualizar os leads.
                </p>
            </div>
        );
    }
    return (
        <div className="
        w-full min-w-0 rounded-xl bg-white
        p-3 shadow-sm
        sm:p-5 lg:p-6
    ">
            {/* CABEÇALHO */}
            <div className="
            mb-5 flex flex-col gap-2
            sm:flex-row sm:items-center sm:justify-between
        ">
                <h1 className="text-xl font-semibold">Leads</h1>

                <div className="text-sm text-gray-500">
                    {leads.length} resultado(s)
                </div>
            </div>

            {/* FILTROS E AÇÕES */}
            <div className="mb-6 flex flex-col gap-4">
                <div className="
                grid min-w-0 grid-cols-1 gap-3
                lg:grid-cols-[minmax(0,1fr)_auto]
                lg:items-start
            ">
                    <div className="min-w-0">
                        <LeadsFilter
                            status={filters.status ?? ""}
                            search={searchInput ?? ""}
                            userId={filters.userId ?? null}
                            corretores={corretores}
                            canFilterByCorretor={canFilterByCorretor}
                            onStatusChange={handleStatusChanges}
                            onSearchChange={handleSearchChanges}
                            onUserChange={handleUserChange}
                        />
                    </div>

                    <div className="
                    flex flex-col gap-3
                    sm:flex-row sm:flex-wrap sm:items-center
                    lg:justify-end
                ">
                        <div className="w-full sm:w-auto">
                            <DatePicker
                                startDate={filters.startDate}
                                endDate={filters.endDate}
                                onChange={(start, end) => {
                                    updateFilters({
                                        startDate: start,
                                        endDate: end,
                                        page: 0
                                    });
                                }}
                            />
                        </div>

                        <div className="
                        grid grid-cols-2 gap-2
                        sm:flex sm:flex-wrap
                    ">
                            <button
                                onClick={handleClearFilters}
                                className="
                                rounded-lg border px-3 py-2
                                text-sm transition hover:bg-gray-100
                                sm:px-4
                            "
                            >
                                Limpar filtros
                            </button>

                            <Can permission={PermissionName.LEAD_EXPORT}>
                                <button
                                    onClick={() => setPreviewType("export")}
                                    className="
                                    rounded-lg bg-green-600
                                    px-3 py-2 text-sm text-white
                                    transition hover:bg-green-700
                                    sm:px-4
                                "
                                >
                                    Exportar Excel
                                </button>
                            </Can>
                        </div>
                    </div>
                </div>

                <Can permission={PermissionName.LEAD_EXPORT}>
                    {previewType && (
                        <LeadsPreviewModal
                            leads={leads}
                            title="Pré-visualização do Export"
                            confirmLabel="Exportar Excel"
                            onConfirm={() => exportLeadsToExcel(leads)}
                            onCancel={() => setPreviewType(null)}
                        />
                    )}
                </Can>
            </div>

            {/* TABELA */}
            <TableLoadingOverlay
                loading={loading}
                message="Buscando leads..."
                minHeight="min-h-[300px]"
            >
                <div className="w-full min-w-0 overflow-hidden">
                    <div className="w-full overflow-x-auto">
                        <LeadsTable
                            leads={leads}
                            loading={loading}
                            patchLeadStatus={
                                canEdit ? handlePatchStatus : undefined
                            }
                            onSend={
                                canAssign ? openSendModal : undefined
                            }
                            onDelete={
                                canDelete ? handleDelete : undefined
                            }
                            onEdit={
                                canEdit ? setEditingLead : undefined
                            }
                            onOpenNotes={
                                canViewNotes ? openNotes : undefined
                            }
                        />
                    </div>
                </div>

                <LeadsPagination
                    currentPage={filters.page + 1}
                    totalPages={totalPages}
                    onPrev={() =>
                        updateFilters({
                            page: Math.max(0, filters.page - 1)
                        })
                    }
                    onNext={() =>
                        updateFilters({
                            page: filters.page + 1
                        })
                    }
                />
            </TableLoadingOverlay>

            {
                confirmModal && (
                    <LeadsConfirmModal
                        title={confirmModal.title}
                        message={confirmModal.message}
                        confirmLabel={confirmModal.confirmLabel}
                        requireNote={confirmModal.requireNote}
                        onConfirm={confirmModal.onConfirm}
                        onCancel={() => setConfirmModal(null)}
                    />
                )
            }

            <Can permission={PermissionName.NOTE_CREATE}>
                {selectedLead &&
                    <Modal
                        open={!!selectedLead}
                        title={"Anotações de:"}
                        onClose={closeNotes}
                        width="w-[600px]"
                        height="h-[80vh]"
                    >
                        {selectedLead && (
                            <div className="flex flex-col gap-4 h-full">

                                <div>
                                    <h2 className="text-2xl font-semibold">
                                        {selectedLead.nome}
                                    </h2>

                                    <p className="text-gray-500">
                                        {selectedLead.email}
                                    </p>

                                    <p className="text-gray-500">
                                        {selectedLead.telefone}
                                    </p>
                                </div>

                                <div>
                                    <textarea
                                        value={newNote}
                                        onChange={(e) => setNewNote(e.target.value)}
                                        placeholder="Digite uma anotação..."
                                        rows={4}
                                        className="w-full border rounded-lg p-3 resize-none"
                                    />
                                    <LeadsReminderPicker
                                        leadId={selectedLead.id}
                                        date={dateReminder}
                                        open={openReminder}
                                        saving={savingReminder}
                                        onCancel={onCancel}
                                        onSave={onSave}
                                        onSelect={onSelect}
                                    />
                                    <div className="flex justify-between">
                                        <button
                                            onClick={handleAddNote}
                                            disabled={saving}
                                            className="mt-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700"
                                        >
                                            {saving ? "Salvando..." : "Salvar anotação"}
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setOpenReminder(true)}
                                            disabled={openReminder || savingReminder}
                                            className="
        mt-2 rounded-lg bg-blue-600 px-4 py-2
        text-white transition hover:bg-blue-700
        disabled:cursor-not-allowed
        disabled:opacity-50
    "
                                        >
                                            {savingReminder
                                                ? "Criando lembrete..."
                                                : openReminder
                                                    ? "Lembrete aberto"
                                                    : "Novo lembrete"}
                                        </button>
                                    </div>
                                </div>

                                <div className="flex-1 overflow-y-auto border rounded-lg p-3">
                                    {noteLoading ? (
                                        <p>Carregando notas...</p>
                                    ) : leadNotes.length > 0 ? (
                                        leadNotes.map((note) => (
                                            <div
                                                key={note.id}
                                                className="border-b pb-2 mb-2"
                                            >
                                                <p>{note.note}</p>

                                                <span className="text-xs text-gray-500">
                                                    {new Date(note.createdAt)
                                                        .toLocaleString("pt-BR")}
                                                </span>
                                            </div>
                                        ))
                                    ) : (
                                        <p>Nenhuma anotação encontrada.</p>
                                    )}
                                </div>

                            </div>
                        )}
                    </Modal>}
            </Can>

            <Can permission={PermissionName.LEAD_EDIT}>
                {editingLead && <LeadEditModal
                    open={!!editingLead}
                    lead={editingLead}
                    onClose={() => setEditingLead(null)}
                    onSave={handleEditLead}
                />}
            </Can>

            <Can permission={PermissionName.LEAD_ASSIGN}>
                {sendModal &&
                    <LeadChangeUserModal
                        lead={sendModal}
                        onClose={() => setSendModal(null)}
                        users={users}
                        onSave={handleSend}
                    />}
            </Can>
        </div>
    );
}