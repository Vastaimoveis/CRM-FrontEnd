
import { useEffect, useState, type FormEvent } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import axios from "axios";
import { Eye, EyeOff, LockKeyhole, CheckCircle2 } from "lucide-react";
import { activateInvitation, validateInvitation } from "@/services/ativarConta/AtivarContaService";
import type { ValidateInvitationResponseDTO } from "@/shared/types/UserInvitationService";



export default function AtivarContaPage() {

    const navigate = useNavigate();
    const [searchParams] = useSearchParams();

    const token = searchParams.get("token");

    const [invitation, setInvitation] =
        useState<ValidateInvitationResponseDTO | null>(null);

    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    const [error, setError] = useState("");

    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    useEffect(() => {

        let active = true;

        async function loadInvitation() {

            if (!token) {
                setError("Link de ativação inválido ou não informado.");
                setLoading(false);
                return;
            }

            try {

                const data = await validateInvitation(token);

                if (active) {
                    setInvitation(data);
                }

            } catch (err) {

                if (active) {
                    if (axios.isAxiosError(err)) {
                        setError(
                            err.response?.data?.message ??
                            "Não foi possível validar seu convite. Ele pode estar expirado ou já ter sido utilizado."
                        );
                    } else {
                        setError("Ocorreu um erro ao validar seu convite.");
                    }
                }

            } finally {

                if (active) {
                    setLoading(false);
                }
            }
        }

        loadInvitation();

        return () => {
            active = false;
        };

    }, [token]);

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {

        event.preventDefault();

        if (!token) {
            setError("Token de ativação não encontrado.");
            return;
        }

        if (password.length < 8) {
            setError("A senha precisa ter pelo menos 8 caracteres.");
            return;
        }

        if (new TextEncoder().encode(password).length > 72) {
            setError("A senha ultrapassa o limite de 72 bytes.");
            return;
        }

        if (password !== confirmPassword) {
            setError("As senhas não coincidem.");
            return;
        }

        try {

            setSubmitting(true);
            setError("");

            await activateInvitation({
                token,
                password,
                confirmPassword
            });

            navigate("/login", {
                replace: true,
                state: {
                    message: "Conta ativada com sucesso! Faça seu login."
                }
            });

        } catch (err) {

            if (axios.isAxiosError(err)) {
                setError(
                    err.response?.data?.message ??
                    "Não foi possível ativar sua conta. Tente novamente."
                );
            } else {
                setError("Ocorreu um erro ao ativar sua conta.");
            }

        } finally {
            setSubmitting(false);
        }
    }

    if (loading) {
        return (
            <main className="min-h-screen flex items-center justify-center bg-slate-50 px-4">
                <div className="text-center">
                    <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-blue-600" />
                    <p className="text-sm text-slate-600">
                        Validando seu convite...
                    </p>
                </div>
            </main>
        );
    }

    if (error && !invitation) {
        return (
            <main className="min-h-screen flex items-center justify-center bg-slate-50 px-4">
                <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-sm text-center">

                    <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-red-100">
                        <LockKeyhole className="h-7 w-7 text-red-600" />
                    </div>

                    <h1 className="mb-3 text-xl font-semibold text-slate-800">
                        Convite indisponível
                    </h1>

                    <p className="mb-6 text-sm text-slate-600">
                        {error}
                    </p>

                    <button
                        type="button"
                        onClick={() => navigate("/login")}
                        className="w-full rounded-lg bg-blue-600 px-4 py-3 font-medium text-white transition hover:bg-blue-700"
                    >
                        Ir para o login
                    </button>

                </div>
            </main>
        );
    }

    return (
        <main className="min-h-screen flex items-center justify-center bg-slate-50 px-4 py-10">

            <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-sm sm:p-8">

                <div className="mb-7 text-center">

                    <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-blue-100">
                        <CheckCircle2 className="h-7 w-7 text-blue-600" />
                    </div>

                    <h1 className="text-2xl font-bold text-slate-800">
                        Ative sua conta
                    </h1>

                    <p className="mt-2 text-sm text-slate-500">
                        Seu convite foi validado. Agora, defina sua senha para acessar o CRM.
                    </p>

                </div>

                {invitation && (
                    <div className="mb-6 rounded-xl border border-slate-200 bg-slate-50 p-4">

                        <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                            Dados do convite
                        </p>

                        <div className="space-y-2 text-sm">

                            <div>
                                <span className="text-slate-500">Nome:</span>
                                <p className="font-medium text-slate-800">
                                    {invitation.nome}
                                </p>
                            </div>

                            <div>
                                <span className="text-slate-500">E-mail:</span>
                                <p className="font-medium text-slate-800 break-all">
                                    {invitation.email}
                                </p>
                            </div>

                            <div>
                                <span className="text-slate-500">Telefone:</span>
                                <p className="font-medium text-slate-800">
                                    {invitation.telefone}
                                </p>
                            </div>

                            <div>
                                <span className="text-slate-500">Válido até:</span>
                                <p className="font-medium text-slate-800">
                                    {new Date(invitation.expiresAt).toLocaleString("pt-BR")}
                                </p>
                            </div>

                        </div>
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-5">

                    <div>
                        <label
                            htmlFor="password"
                            className="mb-2 block text-sm font-medium text-slate-700"
                        >
                            Nova senha
                        </label>

                        <div className="relative">

                            <input
                                id="password"
                                type={showPassword ? "text" : "password"}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="Digite sua senha"
                                minLength={8}
                                required
                                disabled={submitting}
                                autoComplete="new-password"
                                className="w-full rounded-lg border border-slate-300 px-4 py-3 pr-12 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100"
                            />

                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-700"
                                aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
                            >
                                {showPassword
                                    ? <EyeOff size={19} />
                                    : <Eye size={19} />
                                }
                            </button>

                        </div>

                        <p className="mt-1 text-xs text-slate-500">
                            Mínimo de 8 caracteres.
                        </p>
                    </div>

                    <div>
                        <label
                            htmlFor="confirmPassword"
                            className="mb-2 block text-sm font-medium text-slate-700"
                        >
                            Confirmar senha
                        </label>

                        <div className="relative">

                            <input
                                id="confirmPassword"
                                type={showConfirmPassword ? "text" : "password"}
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                placeholder="Digite novamente sua senha"
                                required
                                disabled={submitting}
                                autoComplete="new-password"
                                className="w-full rounded-lg border border-slate-300 px-4 py-3 pr-12 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100"
                            />

                            <button
                                type="button"
                                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-700"
                                aria-label={showConfirmPassword ? "Ocultar senha" : "Mostrar senha"}
                            >
                                {showConfirmPassword
                                    ? <EyeOff size={19} />
                                    : <Eye size={19} />
                                }
                            </button>

                        </div>
                    </div>

                    {error && (
                        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                            {error}
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={submitting || !password || !confirmPassword}
                        className="w-full rounded-lg bg-blue-600 px-4 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {submitting ? "Ativando conta..." : "Ativar minha conta"}
                    </button>

                </form>

            </div>
        </main>
    );
}
