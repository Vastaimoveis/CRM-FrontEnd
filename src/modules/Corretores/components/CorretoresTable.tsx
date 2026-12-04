import { useState } from "react";
import { MoreVertical, Phone, Mail, MapPin, Briefcase } from "lucide-react";

import type { User } from "@/shared/types/UserTypes";
import capitalizeWords from "@/shared/utils/capitalizeWords";

import CorretorModal, { type EditableUser, type ModalView } from "./CorretorModal";

interface UserTableProps {
    users: User[];
    isLoading: boolean;
    onUpdateUser: (
        userId: string,
        data: EditableUser,
        roleId: string
    ) => Promise<void>;
    onDeleteUser: (userId: string) => Promise<void>;
}

function UserTableSkeleton() {
    return (
        <>
            {/* DESKTOP */}
            <div className="hidden overflow-hidden lg:block">
                <table className="w-full min-w-212.5">
                    <thead>
                        <tr className="border-b border-slate-200 bg-slate-50">
                            {["Nome", "Telefone", "E-mail", "Região", "Função", ""].map((item, index) => (
                                <th key={index} className="px-5 py-4">
                                    <div className="h-3 w-20 animate-pulse rounded bg-slate-200">{item}</div>
                                </th>
                            ))}
                        </tr>
                    </thead>

                    <tbody>
                        {Array.from({ length: 6 }).map((_, index) => (
                            <tr key={index} className="border-b border-slate-100">
                                {Array.from({ length: 6 }).map((_, col) => (
                                    <td key={col} className="px-5 py-5">
                                        <div className="h-4 w-full max-w-32 animate-pulse rounded bg-slate-200" />
                                    </td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* MOBILE E TABLET */}
            <div className="grid grid-cols-1 gap-3 p-3 lg:hidden">
                {Array.from({ length: 4 }).map((_, index) => (
                    <article
                        key={index}
                        className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
                    >
                        <div className="mb-5 flex justify-between">
                            <div className="space-y-3">
                                <div className="h-4 w-36 animate-pulse rounded bg-slate-200" />
                                <div className="h-5 w-20 animate-pulse rounded-full bg-slate-200" />
                            </div>

                            <div className="h-8 w-8 animate-pulse rounded-lg bg-slate-200" />
                        </div>

                        <div className="space-y-4 border-t border-slate-100 pt-4">
                            {Array.from({ length: 4 }).map((_, col) => (
                                <div key={col} className="h-4 w-3/4 animate-pulse rounded bg-slate-200" />
                            ))}
                        </div>
                    </article>
                ))}
            </div>
        </>
    );
}

export function UserTable({ users, isLoading, onUpdateUser, onDeleteUser }: UserTableProps) {
    const [selectedUser, setSelectedUser] = useState<User | null>(null);
    const [modalView, setModalView] = useState<ModalView>("profile");
    function handleSelectUser(user: User) {
        setSelectedUser(user);
        setModalView("profile");
    }

    return (
        <>
            {isLoading ? <UserTableSkeleton /> : <>

                {/* VISUALIZAÇÃO DESKTOP */}
                <div className="hidden overflow-x-auto lg:block">
                    <table className="w-full min-w-212.5 border-collapse text-sm">
                        <thead>
                            <tr className="
                            border-b border-slate-200
                            bg-slate-50 text-left
                            text-xs font-semibold uppercase
                            tracking-wide text-slate-500
                        ">
                                <th className="px-5 py-4">Nome</th>
                                <th className="px-5 py-4">Telefone</th>
                                <th className="px-5 py-4">E-mail</th>
                                <th className="px-5 py-4">Região</th>
                                <th className="px-5 py-4">Função</th>
                                <th className="w-14 px-3 py-4" />
                            </tr>
                        </thead>

                        <tbody>
                            {users.map(user => (
                                <tr
                                    key={user.id}
                                    className="
                                    border-b border-slate-100
                                    transition-colors
                                    hover:bg-slate-50
                                "
                                >
                                    <td className="px-5 py-4 font-medium text-slate-800">
                                        {capitalizeWords(user.nome)}
                                    </td>

                                    <td className="px-5 py-4 text-slate-600">
                                        {user.telefone || "Não informado"}
                                    </td>

                                    <td className="px-5 py-4 text-slate-600">
                                        {user.email || "Não informado"}
                                    </td>

                                    <td className="px-5 py-4 text-slate-600">
                                        {user.regiao}
                                    </td>

                                    <td className="px-5 py-4">
                                        <span className="
                                        inline-flex rounded-full
                                        bg-blue-50 px-2.5 py-1
                                        text-xs font-medium text-blue-700
                                    ">
                                            {user.role.name}
                                        </span>
                                    </td>

                                    <td className="px-3 py-4 text-center">
                                        <button
                                            type="button"
                                            onClick={() => handleSelectUser(user)}
                                            aria-label={`Ações de ${user.nome}`}
                                            className="
                                            rounded-lg p-2
                                            text-slate-500
                                            transition hover:bg-slate-200
                                            hover:text-slate-900
                                        "
                                        >
                                            <MoreVertical size={19} />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* VISUALIZAÇÃO MOBILE E TABLET */}
                <div className="grid grid-cols-1 gap-3 p-3 lg:hidden">
                    {users.map(user => (
                        <article
                            key={user.id}
                            className="
                            rounded-xl border border-slate-200
                            bg-white p-4 shadow-sm
                        "
                        >
                            <div className="flex items-start justify-between gap-3">
                                <div className="min-w-0">
                                    <h3 className="
                                    truncate text-sm font-semibold
                                    text-slate-900
                                ">
                                        {capitalizeWords(user.nome)}
                                    </h3>

                                    <span className="
                                    mt-2 inline-flex rounded-full
                                    bg-blue-50 px-2.5 py-1
                                    text-xs font-medium text-blue-700
                                ">
                                        {user.role.name}
                                    </span>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => handleSelectUser(user)}
                                    aria-label={`Ações de ${user.nome}`}
                                    className="
                                    shrink-0 rounded-lg p-2
                                    text-slate-500
                                    transition hover:bg-slate-100
                                "
                                >
                                    <MoreVertical size={20} />
                                </button>
                            </div>

                            <div className="
                            mt-4 grid grid-cols-1 gap-3
                            border-t border-slate-100 pt-3
                        ">
                                <div className="flex min-w-0 items-center gap-2 text-sm text-slate-600">
                                    <Phone size={16} className="shrink-0 text-slate-400" />
                                    <span className="truncate">
                                        {user.telefone || "Telefone não informado"}
                                    </span>
                                </div>

                                <div className="flex min-w-0 items-center gap-2 text-sm text-slate-600">
                                    <Mail size={16} className="shrink-0 text-slate-400" />
                                    <span className="truncate">
                                        {user.email || "E-mail não informado"}
                                    </span>
                                </div>

                                <div className="flex items-center gap-2 text-sm text-slate-600">
                                    <MapPin size={16} className="shrink-0 text-slate-400" />
                                    <span>{user.regiao}</span>
                                </div>

                                <div className="flex items-center gap-2 text-sm text-slate-600">
                                    <Briefcase size={16} className="shrink-0 text-slate-400" />
                                    <span>{user.role.name}</span>
                                </div>
                            </div>
                        </article>
                    ))}
                </div>
            </>}
            {/* MODAL DE AÇÕES */}
            {selectedUser && (
                <CorretorModal
                    selectedUser={selectedUser}
                    setSelectedUser={setSelectedUser}
                    modalView={modalView}
                    setModalView={setModalView}
                    onUpdateUser={onUpdateUser}
                    onDeleteUser={onDeleteUser}
                />
            )}
        </>
    );
}