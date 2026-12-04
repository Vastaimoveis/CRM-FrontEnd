
import { useEffect, useState, type Dispatch, type SetStateAction } from "react";
import {
    UserRound,
    Mail,
    Phone,
    MapPin,
    Briefcase,
    Pencil,
    Trash2,
    X,
    ArrowLeft,
    Save
} from "lucide-react";

import { RegioesEnum, type User } from "@/shared/types/UserTypes";
import { useToast } from "@/app/providers/Toast/ToastProvider";

export type ModalView = "profile" | "edit" | "delete";


export interface EditableUser {
    nome: string;
    email: string;
    telefone: string;
    regiao: RegioesEnum;
    password: string;
}

interface Props {
    selectedUser: User;
    setSelectedUser: Dispatch<SetStateAction<User | null>>;
    modalView: ModalView;
    setModalView: Dispatch<SetStateAction<ModalView>>;

    onUpdateUser: (
        userId: string,
        data: EditableUser,
        roleId: string
    ) => Promise<void>;

    onDeleteUser: (userId: string) => Promise<void>;
}

const inputClass = `
    w-full rounded-lg border border-slate-300
    bg-white px-3 py-2.5 text-sm text-slate-700
    outline-none transition
    focus:border-slate-900
    focus:ring-2 focus:ring-slate-900/10
`;

const labelClass = "mb-1.5 block text-sm font-medium text-slate-700";

export default function CorretorModal({
    selectedUser,
    setSelectedUser,
    modalView,
    setModalView,
    onUpdateUser,
    onDeleteUser
}: Props) {
    const { showToast } = useToast();

    const [form, setForm] = useState<EditableUser>({
        nome: selectedUser.nome ?? "",
        email: selectedUser.email ?? "",
        telefone: selectedUser.telefone ?? "",
        regiao: selectedUser.regiao,
        password: ""
    });

    const [loading, setLoading] = useState(false);

    const DELETE_CONFIRMATION = "EXCLUIR USUÁRIO";
    const [deleteConfirmation, setDeleteConfirmation] = useState("");

    useEffect(() => {
        setForm({
            nome: selectedUser.nome ?? "",
            email: selectedUser.email ?? "",
            telefone: selectedUser.telefone ?? "",
            regiao: selectedUser.regiao,
            password: ""
        });
    }, [selectedUser]);

    useEffect(() => {
        if (modalView !== "delete") {
            setDeleteConfirmation("");
        }
    }, [modalView]);

    function handleClose() {
        if (loading) return;

        setSelectedUser(null);
        setModalView("profile");
    }

    function handleChange(
        e: React.ChangeEvent<HTMLInputElement>
    ) {
        const { name, value } = e.target;

        setForm(prev => ({
            ...prev,
            [name]: value
        }));
    }

    async function handleSave(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();

        if (!onUpdateUser) {
            showToast("Edição ainda não está conectada à API", "error");
            return;
        }

        setLoading(true);

        try {
            await onUpdateUser(
                selectedUser.id,
                form,
                selectedUser.role.id
            );
            setSelectedUser(prev => {
                if (!prev) return prev;

                return {
                    ...prev,
                    nome: form.nome,
                    email: form.email,
                    telefone: form.telefone,
                    regiao: form.regiao as RegioesEnum
                };
            });

            setForm(prev => ({
                ...prev,
                password: ""
            }));

            showToast("Corretor atualizado com sucesso", "success");
            setModalView("profile");

        } catch {
            showToast("Erro ao atualizar corretor", "error");
        } finally {
            setLoading(false);
        }
    }

    async function handleDelete() {
        if (deleteConfirmation.trim() !== DELETE_CONFIRMATION) {
            showToast("Digite a frase de confirmação corretamente", "error");
            return;
        }

        setLoading(true);

        try {
            await onDeleteUser(selectedUser.id);

            showToast("Usuário excluído com sucesso", "success");

            setSelectedUser(null);
            setModalView("profile");
        } catch (error) {
            console.error("Erro ao excluir usuário:", error);
            showToast("Erro ao excluir usuário", "error");
        } finally {
            setLoading(false);
        }
    }

    const infoItems = [
        {
            label: "E-mail",
            value: selectedUser.email || "Não informado",
            icon: Mail
        },
        {
            label: "Telefone",
            value: selectedUser.telefone || "Não informado",
            icon: Phone
        },
        {
            label: "Região",
            value: selectedUser.regiao || "Não informada",
            icon: MapPin
        },
        {
            label: "Função",
            value: selectedUser.role?.name || "Não informada",
            icon: Briefcase
        }
    ];

    return (
        <div
            className="
                fixed inset-0 z-50
                flex items-center justify-center
                overflow-y-auto bg-black/50
                p-3 sm:p-5
            "
            onClick={handleClose}
        >
            <section
                role="dialog"
                aria-modal="true"
                aria-labelledby="broker-modal-title"
                onClick={e => e.stopPropagation()}
                className="
                    relative my-auto flex w-full max-w-lg
                    max-h-[calc(100dvh-24px)]
                    flex-col overflow-hidden
                    rounded-2xl bg-white shadow-2xl
                "
            >
                {/* CABEÇALHO */}
                <header className="
                    flex items-start justify-between gap-3
                    border-b border-slate-100
                    px-5 py-4 sm:px-6
                ">
                    <div className="min-w-0">
                        <div className="flex items-center gap-2">
                            {modalView !== "profile" && (
                                <button
                                    type="button"
                                    onClick={() => setModalView("profile")}
                                    disabled={loading}
                                    className="
                                        rounded-lg p-1.5
                                        text-slate-500
                                        transition hover:bg-slate-100
                                    "
                                    aria-label="Voltar ao perfil"
                                >
                                    <ArrowLeft size={18} />
                                </button>
                            )}

                            <h2
                                id="broker-modal-title"
                                className="text-lg font-semibold text-slate-900"
                            >
                                {modalView === "profile" && "Perfil do corretor"}
                                {modalView === "edit" && "Editar corretor"}
                                {modalView === "delete" && "Excluir corretor"}
                            </h2>
                        </div>

                        <p className="mt-1 text-sm text-slate-500">
                            {modalView === "profile" && "Informações do usuário e da equipe."}
                            {modalView === "edit" && "Atualize as informações cadastrais."}
                            {modalView === "delete" && "Confirme a exclusão deste usuário."}
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={handleClose}
                        disabled={loading}
                        className="
                            shrink-0 rounded-lg p-2
                            text-slate-400 transition
                            hover:bg-slate-100 hover:text-slate-700
                        "
                        aria-label="Fechar modal"
                    >
                        <X size={19} />
                    </button>
                </header>

                {/* CONTEÚDO */}
                <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5 sm:px-6">

                    {modalView === "profile" && (
                        <>
                            {/* IDENTIFICAÇÃO */}
                            <div className="
                                flex items-center gap-4
                                rounded-xl border border-slate-200
                                bg-slate-50 p-4
                            ">
                                <div className="
                                    flex h-14 w-14 shrink-0
                                    items-center justify-center
                                    rounded-full bg-blue-100
                                    text-blue-700
                                ">
                                    <UserRound size={27} />
                                </div>

                                <div className="min-w-0">
                                    <h3 className="truncate text-base font-semibold text-slate-900">
                                        {selectedUser.nome}
                                    </h3>

                                    <span className="
                                        mt-1 inline-flex rounded-full
                                        bg-blue-50 px-2.5 py-1
                                        text-xs font-medium text-blue-700
                                    ">
                                        {selectedUser.role?.name || "Usuário"}
                                    </span>
                                </div>
                            </div>

                            {/* INFORMAÇÕES */}
                            <div>
                                <h3 className="mb-3 text-sm font-semibold text-slate-800">
                                    Informações cadastrais
                                </h3>

                                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                    {infoItems.map(item => {
                                        const Icon = item.icon;

                                        return (
                                            <div
                                                key={item.label}
                                                className="
                                                    flex min-w-0 items-start gap-3
                                                    rounded-xl border border-slate-200
                                                    p-3.5
                                                "
                                            >
                                                <div className="
                                                    rounded-lg bg-slate-100
                                                    p-2 text-slate-500
                                                ">
                                                    <Icon size={17} />
                                                </div>

                                                <div className="min-w-0">
                                                    <p className="text-xs text-slate-500">
                                                        {item.label}
                                                    </p>

                                                    <p className="mt-1 wrap-break-word text-sm font-medium text-slate-800">
                                                        {item.value}
                                                    </p>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* AÇÕES */}
                            <div className="flex flex-col gap-2 pt-1 sm:flex-row">
                                <button
                                    type="button"
                                    onClick={() => setModalView("edit")}
                                    className="
                                        inline-flex flex-1 items-center
                                        justify-center gap-2 rounded-lg
                                        bg-slate-900 px-4 py-2.5
                                        text-sm font-semibold text-white
                                        transition hover:bg-slate-800
                                    "
                                >
                                    <Pencil size={16} />
                                    Editar informações
                                </button>

                                <button
                                    type="button"
                                    onClick={() => setModalView("delete")}
                                    className="
                                        inline-flex items-center
                                        justify-center gap-2 rounded-lg
                                        border border-red-200
                                        px-4 py-2.5 text-sm font-semibold
                                        text-red-600 transition
                                        hover:bg-red-50
                                    "
                                >
                                    <Trash2 size={16} />
                                    Excluir
                                </button>
                            </div>
                        </>
                    )}

                    {modalView === "edit" && (
                        <form
                            id="edit-broker-form"
                            onSubmit={handleSave}
                            className="space-y-4"
                        >
                            <div>
                                <label className={labelClass}>
                                    Nome completo
                                </label>

                                <input
                                    name="nome"
                                    value={form.nome}
                                    onChange={handleChange}
                                    className={inputClass}
                                    required
                                />
                            </div>

                            <div>
                                <label className={labelClass}>
                                    E-mail
                                </label>

                                <input
                                    name="email"
                                    type="email"
                                    value={form.email}
                                    onChange={handleChange}
                                    className={inputClass}
                                    required
                                />
                            </div>

                            <div>
                                <label className={labelClass}>
                                    Telefone
                                </label>

                                <input
                                    name="telefone"
                                    type="tel"
                                    value={form.telefone}
                                    onChange={handleChange}
                                    className={inputClass}
                                />
                            </div>
                            <div>
                                <label className={labelClass}>
                                    Senha
                                </label>

                                <input
                                    name="password"
                                    type="password"
                                    value={form.password}
                                    onChange={handleChange}
                                    className={inputClass}
                                    placeholder="Digite a nova senha"
                                    autoComplete="new-password"
                                    required
                                />
                            </div>
                            <div>
                                <label className={labelClass}>
                                    Região
                                </label>

                                <select
                                    name="regiao"
                                    value={form.regiao}
                                    onChange={e =>
                                        setForm(prev => ({
                                            ...prev,
                                            regiao: e.target.value as RegioesEnum
                                        }))
                                    }
                                    className={inputClass}
                                    required
                                >
                                    {Object.values(RegioesEnum).map(regiao => (
                                        <option key={regiao} value={regiao}>
                                            {regiao}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="
                                rounded-lg border border-slate-200
                                bg-slate-50 p-3
                            ">
                                <p className="text-xs text-slate-500">
                                    Função
                                </p>

                                <p className="mt-1 text-sm font-medium text-slate-700">
                                    {selectedUser.role?.name || "Usuário"}
                                </p>

                                <p className="mt-1 text-xs text-slate-500">
                                    A função não pode ser alterada por esta edição.
                                </p>
                            </div>
                        </form>
                    )}

                    {modalView === "delete" && (
                        <div className="space-y-4">
                            <div className="
            flex items-start gap-3
            rounded-xl border border-red-100
            bg-red-50 p-4
        ">
                                <div className="rounded-lg bg-red-100 p-2 text-red-600">
                                    <Trash2 size={19} />
                                </div>

                                <div>
                                    <h3 className="text-sm font-semibold text-red-800">
                                        Deseja realmente excluir este usuário?
                                    </h3>

                                    <p className="mt-1 text-sm text-red-700">
                                        Você está prestes a excluir{" "}
                                        <strong>{selectedUser.nome}</strong>.
                                        Essa ação pode afetar os dados relacionados
                                        a esse usuário.
                                    </p>
                                </div>
                            </div>

                            <p className="text-xs text-slate-500">
                                Verifique se existem leads, atendimentos ou outros
                                registros vinculados antes de continuar.
                            </p>

                            <div>
                                <label className={labelClass}>
                                    Digite <strong>{DELETE_CONFIRMATION}</strong> para confirmar:
                                </label>

                                <input
                                    type="text"
                                    value={deleteConfirmation}
                                    onChange={e => setDeleteConfirmation(e.target.value)}
                                    placeholder="EXCLUIR USUÁRIO"
                                    disabled={loading}
                                    className={inputClass}
                                    autoComplete="off"
                                />

                                {deleteConfirmation.length > 0 &&
                                    deleteConfirmation.trim() !== DELETE_CONFIRMATION && (
                                        <p className="mt-1 text-xs text-red-600">
                                            A frase digitada não corresponde à confirmação.
                                        </p>
                                    )}
                            </div>
                        </div>
                    )}
                </div>

                {/* RODAPÉ */}
                {modalView !== "profile" && (
                    <footer className="
                        flex flex-col-reverse gap-2
                        border-t border-slate-100
                        px-5 py-4 sm:flex-row sm:justify-end sm:px-6
                    ">
                        <button
                            type="button"
                            onClick={() => setModalView("profile")}
                            disabled={loading}
                            className="
                                rounded-lg border border-slate-300
                                px-4 py-2.5 text-sm font-medium
                                text-slate-700 transition
                                hover:bg-slate-50 disabled:opacity-50
                            "
                        >
                            Cancelar
                        </button>

                        {modalView === "edit" && (
                            <button
                                type="submit"
                                form="edit-broker-form"
                                disabled={loading}
                                className="
                                    inline-flex items-center justify-center
                                    gap-2 rounded-lg bg-slate-900
                                    px-5 py-2.5 text-sm font-semibold
                                    text-white transition hover:bg-slate-800
                                    disabled:cursor-not-allowed disabled:opacity-50
                                "
                            >
                                <Save size={16} />
                                {loading ? "Salvando..." : "Salvar alterações"}
                            </button>
                        )}

                        {modalView === "delete" && (
                            <button
                                type="button"
                                onClick={handleDelete}
                                disabled={
                                    loading ||
                                    deleteConfirmation.trim() !== DELETE_CONFIRMATION
                                }
                                className="
            rounded-lg bg-red-600
            px-5 py-2.5 text-sm font-semibold
            text-white transition hover:bg-red-700
            disabled:cursor-not-allowed disabled:opacity-50
        "
                            >
                                {loading ? "Excluindo..." : "Confirmar exclusão"}
                            </button>
                        )}
                    </footer>
                )}
            </section>
        </div>
    );
}
