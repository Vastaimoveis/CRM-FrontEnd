import { useState } from "react";
import { Check, Copy, MessageCircle, X } from "lucide-react";

import type { CreateInvitationResponseDTO } from "@/services/users/userService";
import { useToast } from "@/app/providers/Toast/ToastProvider";

interface Props {
    invitation: CreateInvitationResponseDTO;
    onClose: () => void;
}

export default function InvitationSuccessModal({
    invitation,
    onClose,
}: Props) {
    const [copied, setCopied] = useState(false);
    const { showToast } = useToast();

    const { nome, email, telefone } = invitation.invitation;
    const link = invitation.invitationLink;

    async function handleCopyLink() {
        try {
            await navigator.clipboard.writeText(link);

            setCopied(true);
            showToast("Link copiado com sucesso!", "success");
        } catch {
            showToast("Não foi possível copiar o link.", "error");
        }
    }

    function handleWhatsApp() {
        const message = [
            `Olá, ${nome}!`,
            "",
            "Seu convite para fazer parte da equipe foi criado.",
            "Para ativar sua conta e cadastrar sua senha, acesse o link abaixo:",
            "",
            link,
            "",
            "Atenção: este link é válido por 24 horas."
        ].join("\n");

        let phone = telefone.replace(/\D/g, "");

        // Adiciona o código do Brasil caso ainda não esteja presente.
        if (phone.length === 10 || phone.length === 11) {
            phone = `55${phone}`;
        }

        const whatsappUrl = phone
            ? `https://wa.me/${phone}?text=${encodeURIComponent(message)}`
            : `https://wa.me/?text=${encodeURIComponent(message)}`;

        window.open(whatsappUrl, "_blank", "noopener,noreferrer");
    }

    return (
        <div
            className="
                fixed inset-0 z-60
                flex items-center justify-center
                overflow-y-auto bg-black/50 p-4
            "
            onClick={onClose}
        >
            <section
                role="dialog"
                aria-modal="true"
                aria-labelledby="invitation-success-title"
                onClick={e => e.stopPropagation()}
                className="
                    my-auto w-full max-w-lg
                    rounded-2xl bg-white p-5
                    shadow-2xl sm:p-6
                "
            >
                {/* CABEÇALHO */}
                <div className="mb-5 flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                        <div className="
                            flex h-12 w-12 shrink-0
                            items-center justify-center
                            rounded-full bg-green-100
                            text-green-600
                        ">
                            <Check size={26} />
                        </div>

                        <div>
                            <h2
                                id="invitation-success-title"
                                className="text-xl font-semibold text-slate-900"
                            >
                                Convite criado!
                            </h2>

                            <p className="text-sm text-slate-500">
                                O futuro corretor já pode ativar sua conta.
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        className="
                            rounded-lg p-2
                            text-slate-400 transition
                            hover:bg-slate-100 hover:text-slate-700
                        "
                        aria-label="Fechar modal"
                    >
                        <X size={19} />
                    </button>
                </div>

                {/* DADOS DO CONVIDADO */}
                <div className="
                    mb-5 space-y-1
                    rounded-xl border border-slate-200
                    bg-slate-50 p-4
                ">
                    <p className="font-semibold text-slate-900">
                        {nome}
                    </p>

                    <p className="text-sm text-slate-500">
                        {email}
                    </p>

                    <p className="text-sm text-slate-500">
                        {telefone}
                    </p>
                </div>

                {/* LINK */}
                <div className="mb-5">
                    <label className="
                        mb-2 block text-sm
                        font-medium text-slate-700
                    ">
                        Link de ativação
                    </label>

                    <div className="flex min-w-0 gap-2">
                        <input
                            readOnly
                            value={link}
                            onFocus={e => e.target.select()}
                            className="
                                min-w-0 flex-1 rounded-lg
                                border border-slate-300
                                bg-slate-50 px-3 py-2.5
                                text-sm text-slate-700
                                outline-none
                            "
                        />

                        <button
                            type="button"
                            onClick={handleCopyLink}
                            className="
                                inline-flex shrink-0 items-center
                                gap-2 rounded-lg border
                                border-slate-300 px-3 py-2.5
                                text-sm font-medium text-slate-700
                                transition hover:bg-slate-100
                            "
                        >
                            {copied ? (
                                <Check size={17} />
                            ) : (
                                <Copy size={17} />
                            )}

                            {copied ? "Copiado" : "Copiar"}
                        </button>
                    </div>

                    <p className="mt-2 text-xs text-slate-500">
                        O link expira em 24 horas e pode ser utilizado uma única vez.
                    </p>
                </div>

                {/* AÇÕES */}
                <div className="flex flex-col gap-2 sm:flex-row">
                    <button
                        type="button"
                        onClick={handleWhatsApp}
                        className="
                            inline-flex flex-1 items-center
                            justify-center gap-2 rounded-lg
                            bg-green-600 px-4 py-3
                            text-sm font-semibold text-white
                            transition hover:bg-green-700
                        "
                    >
                        <MessageCircle size={19} />
                        Compartilhar pelo WhatsApp
                    </button>

                    <button
                        type="button"
                        onClick={onClose}
                        className="
                            rounded-lg border border-slate-300
                            px-5 py-3 text-sm font-medium
                            text-slate-700 transition
                            hover:bg-slate-50
                        "
                    >
                        Concluir
                    </button>
                </div>
            </section>
        </div>
    );
}