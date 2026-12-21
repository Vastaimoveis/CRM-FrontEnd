import type { TipoDocumento } from "./documentTypes";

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
        tipo: "CERTIDAO",
        label: "Certidão (nascimento, casamento, divórcio, óbito)",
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
        tipo: "EXTRATO_FGTS",
        label: "Extrato FGTS",
        limit: 10,
        group: "REGISTRADO",
    },
    {
        tipo: "CARTEIRA_TRABALHO",
        label: "Carteira de trabalho",
        limit: 10,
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
        limit: 30,
        group: "MISTA",
    },
    {
        tipo: "OUTROS",
        label: "Outros documentos",
        limit: 15,
        group: "MISTA",
    },
];
