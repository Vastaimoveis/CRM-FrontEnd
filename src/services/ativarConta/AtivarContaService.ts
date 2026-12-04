import type { ActivateInvitationDTO, ValidateInvitationResponseDTO } from "@/shared/types/UserInvitationService";
import { api } from "../api/api";


export async function validateInvitation(
    token: string
): Promise<ValidateInvitationResponseDTO> {

    const response = await api.get<ValidateInvitationResponseDTO>(
        "/users/invitations/validate",
        {
            params: { token }
        }
    );

    return response.data;
}

export async function activateInvitation(
    dto: ActivateInvitationDTO
): Promise<void> {

    await api.post(
        "/users/invitations/activate",
        dto
    );
}
