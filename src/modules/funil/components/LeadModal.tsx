
import { useEffect, useState, type FormEvent } from "react";

import { useToast } from "@/app/providers/Toast/ToastProvider";
import { useLeadNotes } from "@/app/providers/LeadNote/LeadNoteProvider";
import { useRole } from "@/app/providers/Role/RoleProvider";
import { useUsers } from "@/app/providers/User/UserProvider";

import { useHooksFunnel } from "../hooks/useHooksFunnel";

import {
  LeadStatus,
  type CreateLeadDTO,
  type Lead
} from "@/shared/types/LeadType";

import { PermissionName } from "@/services/permission/permissionTypes";
import { Can } from "@/shared/components/Can";

import { validatePhone } from "@/shared/utils/validatePhone";
import capitalizeWords from "@/shared/utils/capitalizeWords";
import { normalizeApiError } from "@/shared/utils/NormalizeApiError";

interface Props {
  open: boolean;
  onClose: () => void;
  createLead: (data: CreateLeadDTO) => Promise<Lead>;
}

export default function LeadModal({
  open,
  onClose,
  createLead
}: Props) {

  const { showToast } = useToast();
  const { createNewLeadNote } = useLeadNotes();

  const { hasPermission } = useRole();
  const { corretores, loadCorretores } = useUsers();

  const {
    form,
    loading,
    setLoading,
    handleStatusChange,
    handleChange,
    resetForm
  } = useHooksFunnel();

  const [note, setNote] = useState("");
  const [selectedCorretorId, setSelectedCorretorId] = useState("");

  const canAssignLead = hasPermission(PermissionName.LEAD_ASSIGN);

  function handleClose() {
    if (loading) return;

    resetForm();
    setNote("");
    setSelectedCorretorId("");

    onClose();
  }


  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (loading) return;

    if (!validatePhone(form.telefone)) {
      showToast("Telefone inválido", "error");
      return;
    }

    setLoading(true);

    try {
      const payload: CreateLeadDTO = {
        nome: capitalizeWords(form.nome),
        email: form.email.trim(),
        telefone: form.telefone,
        status: form.status,
        origem: form.origem,

        ...(canAssignLead && selectedCorretorId
          ? { userId: selectedCorretorId }
          : {})
      };

      const createdLead = await createLead(payload);

      // A criação do Lead já foi concluída.
      // Uma falha na anotação não deve sugerir que o Lead não foi criado.
      if (note.trim()) {
        try {
          await createNewLeadNote({
            leadId: createdLead.id,
            note: note.trim()
          });
        } catch (error) {
          console.error("Erro ao criar anotação:", error);

          showToast(
            "Lead criado, mas não foi possível salvar a anotação.",
            "error"
          );
        }
      }

      resetForm();
      setNote("");
      setSelectedCorretorId("");

      onClose();

      showToast("Lead criado com sucesso", "success");

    } catch (error: unknown) {
      console.error("Erro ao criar Lead:", error);

      const apiError = normalizeApiError(error);

      switch (apiError.errorCode) {
        case "LEAD_EMAIL_DUPLICATE":
          showToast(apiError.message, "error");
          break;

        case "LEAD_PHONE_DUPLICATE":
          showToast(apiError.message, "warning");
          break;

        case "LEAD_ASSIGN_FORBIDDEN":
          showToast(apiError.message, "error");
          break;

        case "LEAD_CORRETOR_NOT_FOUND":
        case "LEAD_USER_NOT_CORRETOR":
          showToast(apiError.message, "error");
          break;

        default:
          showToast(apiError.message, "error");
          break;

      }
    } finally {
      setLoading(false);
    }
  }


  useEffect(() => {
    if (!open || !canAssignLead) return;

    async function load() {
      try {
        await loadCorretores();
      } catch (error) {
        console.error(
          "[LeadModal] Erro ao carregar corretores:",
          error
        );
      }
    }

    void load();

  }, [open, canAssignLead, loadCorretores]);


  // Todos os Hooks devem ser executados antes deste retorno
  if (!open) return null;


  return (
    <div className="
        fixed inset-0 z-50
        flex items-center justify-center
        overflow-y-auto
        bg-black/40 backdrop-blur-sm
        p-3 sm:p-5
    ">
      {/* BACKDROP */}
      <div
        className="absolute inset-0"
        onClick={handleClose}
      />

      {/* MODAL */}
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-lead-title"
        className="
                relative z-10
                flex w-full max-w-lg flex-col
                max-h-[calc(100dvh-24px)]
                overflow-hidden
                rounded-xl bg-white
                shadow-2xl
                sm:max-h-[calc(100dvh-40px)]
                sm:rounded-2xl
                animate-fadeIn
            "
      >
        {/* CABEÇALHO */}
        <div className="
                shrink-0 border-b border-slate-100
                px-4 py-4
                sm:px-6 sm:py-2
            ">
          <h2
            id="create-lead-title"
            className="text-lg font-semibold text-slate-900 sm:text-xl"
          >
            Novo Lead
          </h2>

          <p className="mt-1 text-xs text-slate-500 sm:text-sm">
            Preencha os dados para cadastrar uma nova oportunidade.
          </p>
        </div>

        {/* CONTEÚDO */}
        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-2 sm:px-6">

          <form
            onSubmit={handleSubmit}
            className="flex flex-col gap-4"
          >

            {/* DADOS DO LEAD */}
            <div className="flex flex-col gap-3">

              {/* NOME */}
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="lead-nome"
                  className="text-sm font-medium text-slate-700"
                >
                  Nome completo
                </label>

                <input
                  id="lead-nome"
                  type="text"
                  name="nome"
                  placeholder="Digite o nome do lead"
                  value={form.nome}
                  onChange={handleChange}
                  disabled={loading}
                  required
                  className="
                  w-full rounded-lg border border-slate-300
                  bg-white px-3.5 py-2.5 text-sm text-slate-800
                  placeholder:text-slate-400
                  transition-colors
                  hover:border-slate-400
                  focus:border-slate-900 focus:outline-none
                  focus:ring-2 focus:ring-slate-900/10
                  disabled:cursor-not-allowed disabled:bg-slate-50
                "
                />
              </div>

              {/* EMAIL E TELEFONE */}
              <div
                className={`
                          grid grid-cols-1 gap-3
                          ${canAssignLead ? "sm:grid-cols-2" : ""}
                        `}
              >
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="lead-email"
                    className="text-sm font-medium text-slate-700"
                  >
                    Email
                  </label>

                  <input
                    id="lead-email"
                    type="email"
                    name="email"
                    placeholder="email@exemplo.com"
                    value={form.email}
                    onChange={handleChange}
                    disabled={loading}
                    className="
                    w-full rounded-lg border border-slate-300
                    bg-white px-3.5 py-2.5 text-sm text-slate-800
                    placeholder:text-slate-400
                    transition-colors hover:border-slate-400
                    focus:border-slate-900 focus:outline-none
                    focus:ring-2 focus:ring-slate-900/10
                    disabled:cursor-not-allowed disabled:bg-slate-50
                  "
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="lead-telefone"
                    className="text-sm font-medium text-slate-700"
                  >
                    Telefone
                  </label>

                  <input
                    id="lead-telefone"
                    type="tel"
                    name="telefone"
                    placeholder="(00) 00000-0000"
                    value={form.telefone}
                    onChange={handleChange}
                    disabled={loading}
                    required
                    className="
                    w-full rounded-lg border border-slate-300
                    bg-white px-3.5 py-2.5 text-sm text-slate-800
                    placeholder:text-slate-400
                    transition-colors hover:border-slate-400
                    focus:border-slate-900 focus:outline-none
                    focus:ring-2 focus:ring-slate-900/10
                    disabled:cursor-not-allowed disabled:bg-slate-50
                  "
                  />
                </div>

              </div>

              {/* ANOTAÇÃO */}
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="lead-note"
                    className="text-sm font-medium text-slate-700"
                  >
                    Anotação inicial
                  </label>

                  <span className="text-xs text-slate-400">
                    Opcional
                  </span>
                </div>

                <textarea
                  id="lead-note"
                  placeholder="Adicione informações relevantes sobre o contato..."
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  disabled={loading}
                  rows={3}
                  className="
                  w-full resize-none rounded-lg
                  border border-slate-300 bg-white
                  px-3.5 py-3 text-sm text-slate-800
                  placeholder:text-slate-400
                  transition-colors hover:border-slate-400
                  focus:border-slate-900 focus:outline-none
                  focus:ring-2 focus:ring-slate-900/10
                  disabled:cursor-not-allowed disabled:bg-slate-50
                "
                />
              </div>

            </div>

            {/* DIVISOR */}
            <div className="border-t border-slate-100" />

            {/* CONFIGURAÇÕES INICIAIS */}
            <div className="flex flex-col gap-3">

              <h3 className="text-sm font-semibold text-slate-800">
                Configuração inicial
              </h3>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

                {/* STATUS */}
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="lead-status"
                    className="text-sm font-medium text-slate-700"
                  >
                    Status inicial
                  </label>

                  <select
                    id="lead-status"
                    value={form.status}
                    onChange={(e) =>
                      handleStatusChange(e.target.value as LeadStatus)
                    }
                    disabled={loading}
                    className="
                    w-full rounded-lg border border-slate-300
                    bg-white px-3.5 py-2.5 text-sm text-slate-800
                    transition-colors hover:border-slate-400
                    focus:border-slate-900 focus:outline-none
                    focus:ring-2 focus:ring-slate-900/10
                    disabled:cursor-not-allowed disabled:bg-slate-50
                  "
                  >
                    {Object.values(LeadStatus)
                      .filter(status => status !== LeadStatus.ENCERRADO)
                      .map(status => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                  </select>
                </div>

                {/* CORRETOR */}
                <Can permission={PermissionName.LEAD_ASSIGN}>
                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="lead-corretor"
                      className="text-sm font-medium text-slate-700"
                    >
                      Atribuir a um corretor
                    </label>

                    <select
                      id="lead-corretor"
                      value={selectedCorretorId}
                      onChange={(e) =>
                        setSelectedCorretorId(e.target.value)
                      }
                      disabled={loading}
                      className="
                      w-full rounded-lg border border-slate-300
                      bg-white px-3.5 py-2.5 text-sm text-slate-800
                      transition-colors hover:border-slate-400
                      focus:border-slate-900 focus:outline-none
                      focus:ring-2 focus:ring-slate-900/10
                      disabled:cursor-not-allowed disabled:bg-slate-50
                    "
                    >
                      <option value="">Atribuição padrão</option>

                      {corretores.map(corretor => (
                        <option key={corretor.id} value={corretor.id}>
                          {corretor.nome}
                        </option>
                      ))}
                    </select>

                    {corretores.length === 0 && (
                      <p className="text-xs text-slate-500">
                        Nenhum corretor disponível para atribuição.
                      </p>
                    )}
                  </div>
                </Can>

              </div>
            </div>

            {/* AÇÕES */}
            <div className="
    flex shrink-0 flex-col-reverse gap-2
    border-t border-slate-100
    bg-white px-4 py-4
    sm:flex-row sm:justify-end sm:px-6
">

              <button
                type="button"
                onClick={handleClose}
                disabled={loading}
                className="
        w-full rounded-lg border border-slate-300
        px-5 py-2.5 text-sm font-medium text-slate-700
        transition-colors hover:bg-slate-50
        disabled:cursor-not-allowed disabled:opacity-50
        sm:w-auto
    "
              >
                Cancelar
              </button>

              <button
                type="submit"
                disabled={loading}
                className="
        w-full rounded-lg bg-black px-6 py-2.5
        text-sm font-medium text-white
        transition-all hover:bg-slate-800
        disabled:cursor-not-allowed disabled:opacity-50
        sm:w-auto
    "
              >
                {loading ? "Salvando..." : "Salvar Lead"}
              </button>

            </div>

          </form>
        </div>
      </div>
    </div>
  );

}
