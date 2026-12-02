import { useLeads } from "@/app/providers/Lead/LeadProvider";
import { LeadStatus } from "@/shared/types/LeadType";
import { useEffect, useRef } from "react";
import PipelineColumn from "../components/PipelineColumn";
import { useLeadNotes } from "@/app/providers/LeadNote/LeadNoteProvider";
import Modal from "@/shared/components/leadNotesModal";

export default function OportunidadesPage() {
  const { opportunityColumns, loadMoreOpportunities, fetchOpportunityColumns } = useLeads();

  const {
    leadNotes,
    noteLoading,
    addNote,
    closeNotes,
    newNote,
    setNewNote,
    openNotes,
    saving,
    selectedLead,

  } = useLeadNotes();


  useEffect(() => {

    fetchOpportunityColumns();
  }, [fetchOpportunityColumns]);



  const STATUS_COLUMNS = [
    LeadStatus.ATENDIMENTO,
    LeadStatus.AGUARDANDO,
    LeadStatus.VISITA,
    LeadStatus.NEGOCIACAO,
    LeadStatus.VENDA,
  ] as const;

  const kanbanRef = useRef<HTMLDivElement>(null);

  const isDragging = useRef(false);
  const startX = useRef(0);
  const scrollLeft = useRef(0);

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    // Só permite arrastar com o botão esquerdo.
    if (e.button !== 0) return;

    const container = kanbanRef.current;
    if (!container) return;

    isDragging.current = true;
    startX.current = e.pageX - container.offsetLeft;
    scrollLeft.current = container.scrollLeft;

    container.classList.add("cursor-grabbing");
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isDragging.current) return;

    const container = kanbanRef.current;
    if (!container) return;

    e.preventDefault();

    const x = e.pageX - container.offsetLeft;
    const distance = (x - startX.current) * 1.2;

    container.scrollLeft = scrollLeft.current - distance;
  };

  const stopDragging = () => {
    isDragging.current = false;
    kanbanRef.current?.classList.remove("cursor-grabbing");
  };

  return (
    <div className="flex h-full min-h-0 flex-col bg-gray-50">

      {/* Cabeçalho */}
      <header className="shrink-0 border-b border-gray-200 bg-white px-4 py-4 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-gray-900 sm:text-2xl">
              Oportunidades
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              Acompanhe seus leads em cada etapa do funil.
            </p>
          </div>
        </div>
      </header>

      {/* Kanban */}
      <main className="min-h-0 flex-1 overflow-hidden">

        <div
          ref={kanbanRef}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={stopDragging}
          onMouseLeave={stopDragging}
          className="
    kanban-scroll
    flex h-full items-stretch gap-3
    overflow-x-auto overflow-y-hidden
    px-3 py-4
    cursor-grab select-none
    snap-x snap-mandatory
    sm:gap-4 sm:px-5
    sm:snap-none
  "
        >
          {STATUS_COLUMNS.map((status) => {
            const column = opportunityColumns[status];

            return (
              <div
                key={status}
                className="
          h-full min-h-0 w-[calc(100vw-24px)]
          shrink-0 snap-center
          sm:w-[320px] md:w-85
          xl:w-90
        "
              >
                <PipelineColumn
                  status={status}
                  leads={column.leads}
                  totalElements={column.totalElements}
                  loading={column.loading}
                  loadingMore={column.loadingMore}
                  hasMore={column.page + 1 < column.totalPages}
                  onLoadMore={() => loadMoreOpportunities(status)}
                  onOpenNotes={openNotes}
                />
              </div>
            );
          })}
        </div>

      </main>

      {/* Modal de anotações */}
      <Modal
        open={!!selectedLead}
        title="Anotações do lead"
        onClose={closeNotes}
        width="w-[calc(100vw-24px)] max-w-[600px]"
        height="h-[85dvh] max-h-[750px]"
      >
        {selectedLead && (
          <div className="flex h-full min-h-0 flex-col gap-4">

            <div className="shrink-0 border-b border-gray-100 pb-3">
              <h2 className="text-xl font-semibold text-gray-900 sm:text-2xl">
                {selectedLead.nome}
              </h2>

              <p className="mt-1 break-all text-sm text-gray-500">
                {selectedLead.email}
              </p>

              <p className="text-sm text-gray-500">
                {selectedLead.telefone}
              </p>
            </div>

            <div className="shrink-0">
              <textarea
                value={newNote}
                onChange={(e) => setNewNote(e.target.value)}
                placeholder="Digite uma anotação..."
                rows={4}
                className="
                w-full resize-none rounded-xl border border-gray-300
                bg-white p-3 text-sm outline-none transition
                placeholder:text-gray-400
                focus:border-blue-500 focus:ring-2 focus:ring-blue-100
              "
              />

              <button
                onClick={addNote}
                disabled={saving || !newNote.trim()}
                className="
                mt-2 w-full rounded-xl bg-blue-600 px-4 py-2.5
                text-sm font-semibold text-white transition
                hover:bg-blue-700
                disabled:cursor-not-allowed disabled:opacity-50
                sm:w-auto
              "
              >
                {saving ? "Salvando..." : "Salvar anotação"}
              </button>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto rounded-xl border border-gray-200 bg-gray-50 p-3">
              {noteLoading ? (
                <p className="py-4 text-center text-sm text-gray-500">
                  Carregando notas...
                </p>
              ) : leadNotes.length > 0 ? (
                <div className="space-y-3">
                  {leadNotes.map((note) => (
                    <div
                      key={note.id}
                      className="rounded-lg border border-gray-200 bg-white p-3"
                    >
                      <p className="whitespace-pre-wrap wrap-break-word text-sm text-gray-800">
                        {note.note}
                      </p>

                      <span className="mt-2 block text-xs text-gray-400">
                        {new Date(note.createdAt).toLocaleString("pt-BR")}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="py-4 text-center text-sm text-gray-500">
                  Nenhuma anotação encontrada.
                </p>
              )}
            </div>

          </div>
        )}
      </Modal>
    </div>
  );

}