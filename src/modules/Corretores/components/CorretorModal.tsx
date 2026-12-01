
import { useAuth } from "@/app/providers/Auth/AuthProvider";
import { useToast } from "@/app/providers/Toast/ToastProvider";
import type { User } from "@/shared/types/UserTypes";
import type { Dispatch, SetStateAction } from "react";

interface Props {
    selectedUser: User;
    setSelectedUser: Dispatch<SetStateAction<User | null>>;
    modalView: ModalView;
    setModalView: Dispatch<SetStateAction<ModalView>>;
}

export type ModalView = "menu" | "edit" | "details" | "delete" | "viewLeads";

export default function CorretorModal({
    selectedUser,
    setSelectedUser,
    modalView,
    setModalView
}: Props) {

    const { setVisualUser } = useAuth();
    const { showToast } = useToast();

    function handleSelectUser(user: User) {
        setVisualUser(user);
        handleClose();
        showToast("Usuário aplicado com sucesso", "success");
    }

    function handleClose() {
        setSelectedUser(null);
        setModalView("menu");
    }

    return (
        <div
            className="
                fixed inset-0 z-50
                flex items-center justify-center
                overflow-y-auto
                bg-black/40
                px-3 py-3
                sm:px-5
            "
            onClick={handleClose}
        >
            <div
                role="dialog"
                aria-modal="true"
                className="
                    relative mx-auto
                    max-h-[calc(100dvh-24px)]
                    w-full max-w-md
                    overflow-y-auto
                    rounded-2xl bg-white
                    p-5 shadow-2xl
                    sm:max-h-[calc(100dvh-40px)]
                    sm:p-6
                "
                onClick={(e) => e.stopPropagation()}
            >

                <h2 className="mb-4 pr-8 text-lg font-semibold text-slate-900">
                    {selectedUser.nome}
                </h2>

                {modalView === "menu" && (
                    <div className="flex flex-col gap-2 p-1">
                        <button
                            className="w-full rounded-lg border border-slate-200 py-2 transition hover:bg-slate-50"
                            onClick={() => setModalView("viewLeads")}
                        >
                            Visualizar Leads
                        </button>

                        <button
                            className="w-full rounded-lg border border-slate-200 py-2 transition hover:bg-slate-50"
                            onClick={() => setModalView("details")}
                        >
                            Ver detalhes
                        </button>

                        <button
                            className="w-full rounded-lg bg-red-600 py-2 text-white transition hover:bg-red-700"
                            onClick={() => setModalView("delete")}
                        >
                            Excluir
                        </button>
                    </div>
                )}

                {modalView === "viewLeads" && (
                    <div className="flex flex-col gap-2 p-1">
                        <button
                            className="w-full rounded-lg bg-black p-2 text-white"
                            onClick={() => handleSelectUser(selectedUser)}
                        >
                            Visualizar leads
                        </button>

                        <button
                            className="w-full rounded-lg border p-2"
                            onClick={() => setModalView("menu")}
                        >
                            Voltar
                        </button>
                    </div>
                )}

                {modalView === "details" && (
                    <div className="flex flex-col gap-3 p-1">
                        <h3 className="font-semibold text-slate-800">
                            Detalhes
                        </h3>

                        <div className="space-y-2 text-sm text-slate-600">
                            <p><strong>Email:</strong> {selectedUser.email}</p>
                            <p><strong>Telefone:</strong> {selectedUser.telefone}</p>
                            <p><strong>Região:</strong> {selectedUser.regiao}</p>
                            <p><strong>Função:</strong> {selectedUser.role.name}</p>
                        </div>

                        <div className="flex flex-col gap-2 pt-3 sm:flex-row">
                            <button
                                className="w-full rounded-lg border p-2"
                                onClick={() => setModalView("menu")}
                            >
                                Voltar
                            </button>

                            <button
                                className="w-full rounded-lg bg-black p-2 text-white"
                                onClick={() => setModalView("edit")}
                            >
                                Editar
                            </button>
                        </div>
                    </div>
                )}

                {modalView === "edit" && (
                    <form className="flex flex-col gap-3 p-1">
                        <h3 className="font-semibold">Editar detalhes</h3>

                        <label className="flex flex-col gap-1 text-sm">
                            Email
                            <input
                                className="w-full rounded-lg border p-2"
                                type="text"
                                placeholder={selectedUser.email}
                            />
                        </label>

                        <label className="flex flex-col gap-1 text-sm">
                            Telefone
                            <input
                                className="w-full rounded-lg border p-2"
                                type="text"
                                placeholder={selectedUser.telefone}
                            />
                        </label>

                        <label className="flex flex-col gap-1 text-sm">
                            Região
                            <input
                                className="w-full rounded-lg border p-2"
                                type="text"
                                placeholder={selectedUser.regiao}
                            />
                        </label>

                        <label className="flex flex-col gap-1 text-sm">
                            Função
                            <input
                                className="w-full rounded-lg border p-2"
                                type="text"
                                placeholder={selectedUser.role.name}
                            />
                        </label>

                        <div className="flex flex-col gap-2 pt-3 sm:flex-row">
                            <button
                                type="button"
                                className="w-full rounded-lg border p-2"
                                onClick={() => setModalView("menu")}
                            >
                                Voltar
                            </button>

                            <button
                                type="button"
                                className="w-full rounded-lg bg-black p-2 text-white"
                            >
                                Salvar
                            </button>
                        </div>
                    </form>
                )}

                {modalView === "delete" && (
                    <div className="flex flex-col gap-3">
                        <h3 className="font-semibold">Confirmar exclusão:</h3>

                        <button className="w-full rounded-lg bg-red-600 p-2 text-white">
                            Confirmar
                        </button>

                        <button
                            className="w-full rounded-lg border p-2"
                            onClick={handleClose}
                        >
                            Cancelar
                        </button>
                    </div>
                )}

                <button
                    type="button"
                    onClick={handleClose}
                    className="
                        absolute right-3 top-3
                        rounded-lg p-2
                        text-slate-400
                        transition hover:bg-slate-100
                        hover:text-slate-700
                    "
                    aria-label="Fechar modal"
                >
                    ✕
                </button>
            </div>
        </div>
    );
}
