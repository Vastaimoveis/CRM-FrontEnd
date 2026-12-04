import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { createUser, getAllUsers, type CreateUserDTO, updateUser as updateUserService, getCorretores, type UpdateUserDTO, deleteUserService } from "@/services/users/userService";
import type { User } from "@/shared/types/UserTypes";
import capitalizeWords from "@/shared/utils/capitalizeWords";
import type { FollowUpCorretorOption } from "@/modules/Follow-up/components/followBoard/FollowFilter/FollowFilter";

interface UserContextType {
    users: User[] | null;
    setUsers: React.Dispatch<React.SetStateAction<User[] | null>>;
    corretores: FollowUpCorretorOption[];
    loading: boolean;
    fetchUsers: () => Promise<void>;
    loadCorretores: () => Promise<void>;
    CreateUser: (userDTO: CreateUserDTO) => Promise<void>;
    updateUser: (
        userId: string,
        data: UpdateUserDTO
    ) => Promise<void>;
    getUserById: (id: string) => User | null;
    DeleteUser: (userId: string) => Promise<void>;
}

const UserContext = createContext<UserContextType | null>(null);

export function UserProvider({ children }: { children: ReactNode }) {
    const [users, setUsers] = useState<User[] | null>(null)
    const [loading, setLoading] = useState(true);
    const [corretores, setCorretores] =
        useState<FollowUpCorretorOption[]>([]);

    const fetchUsers = useCallback(async () => {

        const data = await getAllUsers();

        setUsers(data.content.map((user) => (
            {
                ...user, nome: capitalizeWords(user.nome)
            })));


    }, []
    )

    const CreateUser = useCallback(async (userDTO: CreateUserDTO) => {
        const userCreated = await createUser(userDTO)
        setUsers(prev => prev ? [...prev, userCreated] : [userCreated]);
    },
        []
    )

    const loadCorretores = useCallback(async () => {
        try {
            const response = await getCorretores();

            const options: FollowUpCorretorOption[] = response.map(
                corretor => ({
                    id: corretor.id,
                    nome: capitalizeWords(corretor.nome)
                })
            );

            setCorretores(options);

        } catch (error) {
            console.error(
                "[UserProvider] Erro ao carregar corretores:",
                error
            );

            throw error;
        }
    }, []);

    const updateUser = useCallback(async (
        userId: string,
        data: UpdateUserDTO
    ) => {
        const userUpdated = await updateUserService(userId, data);

        setUsers(prev => {
            if (!prev) return prev;

            return prev.map(currentUser =>
                currentUser.id === userUpdated.id
                    ? {
                        ...userUpdated,
                        nome: capitalizeWords(userUpdated.nome)
                    }
                    : currentUser
            );
        });
    }, []);


    const getUserById = useCallback(
        (id: string) =>
            users?.find(user => user.id === id) ?? null,
        [users]
    );


    useEffect(() => {
        async function load() {
            setLoading(true);

            try {
                await fetchUsers();
            } catch (error) {
                console.error(
                    "[UserProvider] Erro ao carregar usuários:",
                    error
                );
            } finally {
                setLoading(false);
            }
        }

        void load();

    }, [fetchUsers]);

    const DeleteUser = useCallback(async (userId: string) => {
        await deleteUserService(userId);

        setUsers(prev =>
            prev?.filter(user => user.id !== userId) ?? null
        );

        setCorretores(prev =>
            prev.filter(corretor => corretor.id !== userId)
        );
    }, []);

    const value = useMemo(() => ({
        CreateUser,
        corretores,
        loadCorretores,
        getUserById,
        fetchUsers,
        setUsers,
        updateUser,
        users,
        loading,
        DeleteUser
    }), [
        CreateUser,
        corretores,
        loadCorretores,
        getUserById,
        fetchUsers,
        setUsers,
        updateUser,
        users,
        loading,
        DeleteUser
    ])

    return (
        <UserContext.Provider
            value={value}
        >
            {children}
        </UserContext.Provider>
    )
}



export function useUsers() {
    const context = useContext(UserContext);

    if (!context) {
        throw new Error(
            "useUsers deve ser usado dentro de UserProvider"
        );
    }

    return context;
}