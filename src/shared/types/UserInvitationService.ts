
export interface ValidateInvitationResponseDTO {
    nome: string;
    email: string;
    telefone: string;
    expiresAt: string;
}

export interface ActivateInvitationDTO {
    token: string;
    password: string;
    confirmPassword: string;
}
