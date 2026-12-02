export enum LeadStatus {
  CADASTRADO = "CADASTRADO",
  ATENDIMENTO = "ATENDIMENTO",
  AGUARDANDO = "AGUARDANDO",
  VISITA = "VISITA",
  NEGOCIACAO = "NEGOCIACAO",
  VENDA = "VENDA",
  ENCERRADO = "ENCERRADO"
}
export enum LeadOrigem {
  CRM = "CRM",
  SITE = "SITE",
  FACEBOOK = "FACEBOOK",
  GOOGLE = "GOOGLE",
  WHATSAPP = "WHATSAPP",
  OUTROS = "OUTROS"
}

export interface Lead {
  id: string;
  userId: string;
  nome: string;
  email: string;
  telefone: string;

  status: LeadStatus;
  hasNotes: boolean;
  createdAt: Date;
  updatedAt: Date;
  origem: LeadOrigem;
}

export interface LeadPorCorretor {
  corretorId: string;
  corretorNome: string;
  quantidade: number;
}


export interface CreateLeadDTO {
  nome: string;
  email: string;
  telefone: string;
  status: LeadStatus;
  origem: LeadOrigem
  userId?: string;
}

export interface OpportunityColumnState {
    leads: Lead[];
    page: number;
    totalPages: number;
    totalElements: number;
    loading: boolean;
    loadingMore: boolean;
}

export type OpportunityStatus =
    | LeadStatus.ATENDIMENTO
    | LeadStatus.AGUARDANDO
    | LeadStatus.VISITA
    | LeadStatus.NEGOCIACAO
    | LeadStatus.VENDA;

export type OpportunityColumns = Record<
    OpportunityStatus,
    OpportunityColumnState
>;



export const STATUS_COLORS: Record<LeadStatus, string> = {
  CADASTRADO: "#6B7280",     // cinza
  ATENDIMENTO: "#3B82F6",    // azul
  AGUARDANDO: "#F59E0B",     // amarelo
  VISITA: "#8B5CF6",         // roxo
  NEGOCIACAO: "#EF4444",     // vermelho
  VENDA: "#10B981",          // verde
  ENCERRADO: "#ff1f1f"
};

export const OPPORTUNITY_STATUSES: OpportunityStatus[] = [
    LeadStatus.ATENDIMENTO,
    LeadStatus.AGUARDANDO,
    LeadStatus.VISITA,
    LeadStatus.NEGOCIACAO,
    LeadStatus.VENDA,
];

export const createInitialOpportunityColumns = (): OpportunityColumns => ({
    [LeadStatus.ATENDIMENTO]: {
        leads: [],
        page: 0,
        totalPages: 0,
        totalElements: 0,
        loading: false,
        loadingMore: false,
    },
    [LeadStatus.AGUARDANDO]: {
        leads: [],
        page: 0,
        totalPages: 0,
        totalElements: 0,
        loading: false,
        loadingMore: false,
    },
    [LeadStatus.VISITA]: {
        leads: [],
        page: 0,
        totalPages: 0,
        totalElements: 0,
        loading: false,
        loadingMore: false,
    },
    [LeadStatus.NEGOCIACAO]: {
        leads: [],
        page: 0,
        totalPages: 0,
        totalElements: 0,
        loading: false,
        loadingMore: false,
    },
    [LeadStatus.VENDA]: {
        leads: [],
        page: 0,
        totalPages: 0,
        totalElements: 0,
        loading: false,
        loadingMore: false,
    },
});