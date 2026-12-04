import type { ApiResponse, PageResponse } from "@/shared/types/api";
import type { RegioesEnum, User } from "@/shared/types/UserTypes";
import { api } from "../api/api";
import { unwrapApiResponse } from "../api/unwrap";
import { SYSTEM_ROLES } from "../roles/roleTypes";

export interface CreateUserDTO {
    nome: string;
    telefone: string;
    email: string;
    password: string;
    regiao: RegioesEnum;
    role: string | undefined;
}

export interface UpdateUserDTO {
    nome: string;
    email: string;
    telefone: string;
    password: string;
    regiao: RegioesEnum;
    role: string;
}

export interface CorretorResponse {
    id: string;
    nome: string;
    role: string;
}

// Dados enviados para criar um convite
export interface CreateInvitationDTO {
    nome: string;
    email: string;
    telefone: string;
    regiaoCorretor: RegioesEnum;
}

// Dados do convite retornados pelo backend
export interface InvitationResponseDTO {
    id: string;
    nome: string;
    email: string;
    telefone: string;
    regiaoCorretor: RegioesEnum;
    invitationStatus: "PENDING" | "ACCEPTED" | "EXPIRED" | "REVOKED";
    createdAt: string;
    expiresAt: string;
    acceptedAt: string | null;
    gerenteResponsavel: string;
}

// Resposta completa da criação do convite
export interface CreateInvitationResponseDTO {
    invitation: InvitationResponseDTO;
    invitationLink: string;
}

export async function getCorretores() {
    const response = await api.get("/users?size=100");
    const users = response.data?.data?.content;

    if (!Array.isArray(users)) {
        throw new Error("Formato inesperado na resposta da API de usuários");
    }

    return users.filter(
        user => user.role?.name === SYSTEM_ROLES.CORRETOR
    );
}

export async function getUserById(userId: string): Promise<User> {
    const response = await api.get<ApiResponse<User>>(`/users/${userId}`);
    return unwrapApiResponse(response.data);
}

export async function getAllUsers(): Promise<PageResponse<User>> {
    const response = await api.get<ApiResponse<PageResponse<User>>>("/users");
    return unwrapApiResponse(response.data);
}

export async function updateUser(
    userId: string,
    userDTO: UpdateUserDTO
): Promise<User> {
    const response = await api.put<ApiResponse<User>>(
        `/users/${userId}`,
        userDTO
    );

    return unwrapApiResponse(response.data);
}

export async function createUser(userDto: CreateUserDTO) {
    const response = await api.post<ApiResponse<User>>("/users", userDto);
    return unwrapApiResponse(response.data);
}

// Criação de convite para um futuro corretor
export async function createInvitation(
    invitationDTO: CreateInvitationDTO
): Promise<CreateInvitationResponseDTO> {
    const response = await api.post<CreateInvitationResponseDTO>(
        "/users/invitations",
        invitationDTO
    );

    return response.data;
}

export async function deleteUserService(userId: string): Promise<void> {
    await api.delete(`/users/${userId}`);
}