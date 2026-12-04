import { useState } from "react";

import { formatPhone } from "@/shared/utils/formatPhone";
import { RegioesEnum } from "@/shared/types/UserTypes";

interface CorretorForm {
    nome: string;
    email: string;
    telefone: string;
    regiao: RegioesEnum;
}

const initialForm: CorretorForm = {
    nome: "",
    email: "",
    telefone: "",
    regiao: RegioesEnum.CURITIBA,
};

export function useHooksCorretores() {
    const [form, setForm] = useState<CorretorForm>(initialForm);
    const [loading, setLoading] = useState(false);

    function handleChange(
        e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
    ) {
        const { name, value } = e.target;

        setForm(prev => ({
            ...prev,
            [name]: name === "telefone"
                ? formatPhone(value)
                : value,
        }));
    }

    function resetForm() {
        setForm(initialForm);
    }

    return {
        form,
        setForm,
        loading,
        setLoading,
        handleChange,
        resetForm,
    };
}