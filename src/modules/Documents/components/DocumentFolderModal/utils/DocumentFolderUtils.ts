export function formatFileSize(bytes: number) {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;

    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function formatDate(date: string) {
    return new Date(date).toLocaleDateString("pt-BR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
    });
}

export const documentTypeLabels: Record<string, string> = {
        CPF_RG_CNH: "Documentos pessoais",
        HOLERITE: "Holerites",
        ESTADO_CIVIL: "Comprovantes de estado civil",
        COMPROVANTE_RESIDENCIA: "Comprovantes de residência",
        CARTEIRA_TRABALHO: "Carteira de trabalho",
        EXTRATO_FGTS: "Extratos do FGTS",
        IMPOSTO_RENDA: "Imposto de renda",
        EXTRATO_BANCARIO: "Extratos bancários",
        OUTROS: "Outros documentos",
    };