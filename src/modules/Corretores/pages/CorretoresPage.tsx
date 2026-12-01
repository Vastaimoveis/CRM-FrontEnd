import { useEffect, useMemo, useState } from "react";
import { Eye, EyeOff, UserPlus } from "lucide-react";

import { RegioesEnum } from "@/shared/types/UserTypes";
import { useHooksCorretores } from "../hooks/useHooksCorretores";

import { validatePhone } from "@/shared/utils/validatePhone";
import capitalizeWords from "@/shared/utils/capitalizeWords";

import { useToast } from "@/app/providers/Toast/ToastProvider";
import { useUsers } from "@/app/providers/User/UserProvider";
import { useRole } from "@/app/providers/Role/RoleProvider";

import { SYSTEM_ROLES } from "@/services/roles/roleTypes";
import { PermissionName } from "@/services/permission/permissionTypes";
import { Can } from "@/shared/components/Can";

import { UserTable } from "../components/CorretoresTable";

export default function CorretoresPage() {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const { showToast } = useToast();
    const { roles, loadRoles } = useRole();

    const {
        form,
        setForm,
        handleChange,
        loading,
        resetForm,
        setLoading
    } = useHooksCorretores();

    const { users, CreateUser, fetchUsers } = useUsers();

    const corretorRole = useMemo(
        () => roles.find(role => role.name === SYSTEM_ROLES.CORRETOR),
        [roles]
    );

    useEffect(() => {
        void fetchUsers();
        void loadRoles();
    }, [fetchUsers, loadRoles]);

    useEffect(() => {
        if (!corretorRole) return;

        setForm(prev => ({
            ...prev,
            role: corretorRole.id
        }));
    }, [corretorRole, setForm]);

    function handleClose() {
        if (loading) return;

        setIsModalOpen(false);
        setShowPassword(false);
        resetForm();
    }

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();

        if (!validatePhone(form.telefone)) {
            showToast("Telefone inválido", "error");
            return;
        }

        if (!corretorRole) {
            showToast("Cargo de corretor não encontrado", "error");
            return;
        }

        setLoading(true);

        try {
            const userData = {
                ...form,
                nome: capitalizeWords(form.nome.trim()),
                role: corretorRole.id,
                regiao: form.regiao || RegioesEnum.CURITIBA
            };

            await CreateUser(userData);

            await fetchUsers();

            resetForm();
            setIsModalOpen(false);
            setShowPassword(false);

            showToast("Corretor criado com sucesso", "success");
        } catch {
            showToast("Erro ao criar corretor", "error");
        } finally {
            setLoading(false);
        }
    }

    return (
        <Can permission={PermissionName.USER_VIEW}>
            <main className="
                min-h-screen w-full
                bg-[#F8FAFC] text-slate-900
                px-4 py-5
                sm:px-6 sm:py-7
                lg:px-8
            ">
                <div className="mx-auto max-w-[1600px] space-y-6">

                    {/* CABEÇALHO */}
                    <header className="
                        flex flex-col gap-4
                        sm:flex-row sm:items-center
                        sm:justify-between
                    ">
                        <div>
                            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                                Corretores
                            </h1>

                            <p className="mt-1 text-sm text-slate-500">
                                Gerencie os usuários e a equipe comercial.
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={() => setIsModalOpen(true)}
                            className="
                                inline-flex w-full items-center
                                justify-center gap-2
                                rounded-lg bg-blue-600
                                px-4 py-2.5 text-sm font-semibold
                                text-white shadow-sm
                                transition hover:bg-blue-700
                                sm:w-auto
                            "
                        >
                            <UserPlus size={17} />
                            Novo corretor
                        </button>
                    </header>

                    {/* LISTAGEM */}
                    <section className="
                        overflow-hidden rounded-xl
                        border border-slate-200
                        bg-white shadow-sm
                    ">
                        <div className="
                            flex items-center justify-between
                            border-b border-slate-100
                            px-4 py-4 sm:px-5
                        ">
                            <div>
                                <h2 className="font-semibold text-slate-800">
                                    Equipe de corretores
                                </h2>

                                <p className="mt-1 text-xs text-slate-500">
                                    {users?.length ?? 0} usuário(s) cadastrado(s)
                                </p>
                            </div>
                        </div>

                        {users == null || users.length === 0 ? (
                            <div className="px-4 py-12 text-center">
                                <p className="text-sm text-slate-500">
                                    Nenhum corretor encontrado.
                                </p>
                            </div>
                        ) : (
                            <UserTable users={users} />
                        )}
                    </section>
                </div>

                {/* MODAL DE CADASTRO */}
                {isModalOpen && (
                    <div
                        className="
                            fixed inset-0 z-50
                            flex items-center justify-center
                            overflow-y-auto
                            bg-black/50 p-3
                            sm:p-5
                        "
                        onClick={handleClose}
                    >
                        <section
                            role="dialog"
                            aria-modal="true"
                            aria-labelledby="new-broker-title"
                            onClick={e => e.stopPropagation()}
                            className="
                                my-auto flex w-full max-w-md
                                max-h-[calc(100dvh-24px)]
                                flex-col overflow-hidden
                                rounded-2xl bg-white
                                shadow-2xl
                            "
                        >
                            <header className="
                                border-b border-slate-100
                                px-5 py-4 sm:px-6
                            ">
                                <h2
                                    id="new-broker-title"
                                    className="text-lg font-semibold text-slate-900"
                                >
                                    Novo corretor
                                </h2>

                                <p className="mt-1 text-sm text-slate-500">
                                    Preencha os dados para cadastrar um novo usuário.
                                </p>
                            </header>

                            <form
                                onSubmit={handleSubmit}
                                className="flex min-h-0 flex-1 flex-col"
                            >
                                <div className="
                                    flex-1 space-y-4
                                    overflow-y-auto px-5 py-5
                                    sm:px-6
                                ">
                                    {/* NOME */}
                                    <div>
                                        <label className="mb-1.5 block text-sm font-medium text-slate-700">
                                            Nome completo
                                        </label>

                                        <input
                                            type="text"
                                            name="nome"
                                            placeholder="Nome do corretor"
                                            value={form.nome}
                                            onChange={handleChange}
                                            required
                                            className="
                                                w-full rounded-lg border
                                                border-slate-300 px-3 py-2.5
                                                text-sm outline-none
                                                transition
                                                focus:border-slate-900
                                                focus:ring-2 focus:ring-slate-900/10
                                            "
                                        />
                                    </div>

                                    {/* TELEFONE */}
                                    <div>
                                        <label className="mb-1.5 block text-sm font-medium text-slate-700">
                                            Telefone
                                        </label>

                                        <input
                                            type="tel"
                                            name="telefone"
                                            placeholder="(00) 00000-0000"
                                            value={form.telefone}
                                            onChange={handleChange}
                                            required
                                            className="
                                                w-full rounded-lg border
                                                border-slate-300 px-3 py-2.5
                                                text-sm outline-none
                                                transition
                                                focus:border-slate-900
                                                focus:ring-2 focus:ring-slate-900/10
                                            "
                                        />
                                    </div>

                                    {/* EMAIL */}
                                    <div>
                                        <label className="mb-1.5 block text-sm font-medium text-slate-700">
                                            E-mail
                                        </label>

                                        <input
                                            type="email"
                                            name="email"
                                            placeholder="email@exemplo.com"
                                            value={form.email}
                                            onChange={handleChange}
                                            className="
                                                w-full rounded-lg border
                                                border-slate-300 px-3 py-2.5
                                                text-sm outline-none
                                                transition
                                                focus:border-slate-900
                                                focus:ring-2 focus:ring-slate-900/10
                                            "
                                        />
                                    </div>

                                    {/* SENHA */}
                                    <div>
                                        <label className="mb-1.5 block text-sm font-medium text-slate-700">
                                            Senha
                                        </label>

                                        <div className="relative">
                                            <input
                                                type={showPassword ? "text" : "password"}
                                                name="password"
                                                placeholder="Digite uma senha"
                                                value={form.password}
                                                onChange={handleChange}
                                                className="
                                                    w-full rounded-lg border
                                                    border-slate-300 px-3 py-2.5 pr-11
                                                    text-sm outline-none
                                                    transition
                                                    focus:border-slate-900
                                                    focus:ring-2 focus:ring-slate-900/10
                                                "
                                            />

                                            <button
                                                type="button"
                                                onClick={() => setShowPassword(prev => !prev)}
                                                className="
                                                    absolute right-3 top-1/2
                                                    -translate-y-1/2
                                                    text-slate-400
                                                    transition hover:text-slate-700
                                                "
                                                aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
                                            >
                                                {showPassword ? (
                                                    <EyeOff size={18} />
                                                ) : (
                                                    <Eye size={18} />
                                                )}
                                            </button>
                                        </div>
                                    </div>

                                    {/* CARGO FIXO */}
                                    <div>
                                        <label className="mb-1.5 block text-sm font-medium text-slate-700">
                                            Cargo
                                        </label>

                                        <div className="
                                            rounded-lg border border-slate-200
                                            bg-slate-50 px-3 py-2.5
                                            text-sm text-slate-600
                                        ">
                                            Corretor
                                        </div>
                                    </div>

                                    {/* REGIÃO */}
                                    <div>
                                        <label className="mb-1.5 block text-sm font-medium text-slate-700">
                                            Região
                                        </label>

                                        <select
                                            name="regiao"
                                            value={form.regiao}
                                            className="
                                                w-full rounded-lg border
                                                border-slate-300 bg-white
                                                px-3 py-2.5 text-sm
                                                outline-none transition
                                                focus:border-slate-900
                                                focus:ring-2 focus:ring-slate-900/10
                                            "
                                        >
                                            <option value={RegioesEnum.CURITIBA}>
                                                Curitiba
                                            </option>
                                        </select>
                                    </div>
                                </div>

                                {/* AÇÕES */}
                                <footer className="
                                    flex flex-col-reverse gap-2
                                    border-t border-slate-100
                                    px-5 py-4
                                    sm:flex-row sm:justify-end sm:px-6
                                ">
                                    <button
                                        type="button"
                                        onClick={handleClose}
                                        disabled={loading}
                                        className="
                                            rounded-lg border border-slate-300
                                            px-4 py-2.5 text-sm font-medium
                                            text-slate-700 transition
                                            hover:bg-slate-50
                                            disabled:opacity-50
                                        "
                                    >
                                        Cancelar
                                    </button>

                                    <button
                                        type="submit"
                                        disabled={loading || !corretorRole}
                                        className="
                                            rounded-lg bg-slate-900
                                            px-5 py-2.5 text-sm font-semibold
                                            text-white transition
                                            hover:bg-slate-800
                                            disabled:cursor-not-allowed
                                            disabled:opacity-50
                                        "
                                    >
                                        {loading ? "Salvando..." : "Cadastrar corretor"}
                                    </button>
                                </footer>
                            </form>
                        </section>
                    </div>
                )}
            </main>
        </Can>
    );
}