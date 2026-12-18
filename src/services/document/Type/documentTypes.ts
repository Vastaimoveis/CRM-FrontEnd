
export type TipoDocumento =
    | "CPF_RG_CNH"
    | "HOLERITE"
    | "ESTADO_CIVIL"
    | "COMPROVANTE_RESIDENCIA"
    | "CARTEIRA_TRABALHO"
    | "EXTRATO_FGTS"
    | "IMPOSTO_RENDA"
    | "EXTRATO_BANCARIO"
    | "OUTROS";

export type TipoParticipante = "PRINCIPAL" | "SECUNDARIO";

export interface DocumentUploadRequest {
    originalFileName: string;
    contentType: string;
    sizeBytes: number;
    tipoDocumento: TipoDocumento;
}

export interface DocumentUploadConfirmationRequest {
    originalFileName: string;
    contentType: string;
    sizeBytes: number;
    tipoDocumento: TipoDocumento;
}

export interface DocumentUploadResponse {
    uploadUrl: string;
    documentId: string;
    fileName: string;
    expiresInSeconds: number;
}

export interface LeadDocumentResponse {
    id: string;
    originalFileName: string;
    contentType: string;
    sizeBytes: number;
    tipoDocumento: TipoDocumento;
    uploadedBy: string | null;
    createdAt: string;

    participantId: string;
    participantNome: string;
    tipoParticipante: TipoParticipante;
}

export interface LeadPackageParticipantResponse {
    id: string;
    nome: string;
    cpf: string | null;
    email: string | null;
    telefone: string | null;
    tipo: TipoParticipante;
    leadId: string | null;
    createdAt: string;
}

export interface LeadPackageParticipantRequest {
    nome: string;
    cpf: string;
    email: string;
    telefone: string;
    tipo: TipoParticipante;
}

export interface LeadPackageResponse {
    id: string;
    leadId: string;
    nome: string;
    perfil: string | null;
    empreendimento: string | null;
    leadNome: string;
    corretorNome: string | null;
    totalDocumentos: number;
    participantes: LeadPackageParticipantResponse[];
}

export interface LeadPackageRequest {
    leadId: string;
    nome: string;
    perfil: string | null;
    empreendimento: string | null;
}

export enum Perfil {
    REGISTRADO = "REGISTRADO",
    AUTONOMO = "AUTONOMO",
    MISTO = "MISTO",
}

export interface LeadSummary {
    id: string;
    nome: string;
    telefone: string
}

export interface LeadPackage {
    id: string;
    leadId: string;
    nome: string;
    perfil: string | null;
    empreendimento: string | null;
}

export interface LeadDocument {
    id: string;
    originalFileName: string;
    contentType: string;
    sizeBytes: number;
    createdAt: string;
}


export interface DocumentCategory {
    tipo: TipoDocumento;
    label: string;
    limit: number;
    group: "REGISTRADO" | "MISTA";
}

export const DOCUMENT_CATEGORIES: DocumentCategory[] = [
    {
        tipo: "CPF_RG_CNH",
        label: "CPF, RG ou CNH",
        limit: 3,
        group: "REGISTRADO",
    },
    {
        tipo: "HOLERITE",
        label: "Holerite",
        limit: 5,
        group: "REGISTRADO",
    },
    {
        tipo: "ESTADO_CIVIL",
        label: "Estado civil",
        limit: 3,
        group: "REGISTRADO",
    },
    {
        tipo: "COMPROVANTE_RESIDENCIA",
        label: "Comprovante de residência",
        limit: 3,
        group: "REGISTRADO",
    },
    {
        tipo: "CARTEIRA_TRABALHO",
        label: "Carteira de trabalho",
        limit: 3,
        group: "REGISTRADO",
    },
    {
        tipo: "EXTRATO_FGTS",
        label: "Extrato FGTS",
        limit: 3,
        group: "REGISTRADO",
    },
    {
        tipo: "IMPOSTO_RENDA",
        label: "Imposto de renda",
        limit: 3,
        group: "MISTA",
    },
    {
        tipo: "EXTRATO_BANCARIO",
        label: "Extrato bancário",
        limit: 3,
        group: "MISTA",
    },
    {
        tipo: "OUTROS",
        label: "Outros documentos",
        limit: 3,
        group: "MISTA",
    },
];
