
import logo from "/logo.png";

import { useState } from "react";
import { Eye, EyeOff, LockKeyhole, Mail } from "lucide-react";

import { useLoginForm } from "../hooks/useHooksLogin";

export default function Login() {
  const [showPassword, setShowPassword] = useState(false);

  const {
    email,
    setEmail,
    password,
    setPassword,
    loading,
    erro,
    handleSubmit,
  } = useLoginForm();

  return (
    <main className="grid min-h-dvh bg-[#050914] md:grid-cols-2">

      {/* LADO INSTITUCIONAL */}
      <section
        className="
          flex flex-col items-center justify-center
          bg-white px-6 py-7
          md:min-h-dvh md:px-12 md:py-12
        "
      >
        <div className="flex w-full max-w-xl flex-col items-center text-center">

          <img
            src={logo}
            alt="Vasta Imóveis"
            className="
              w-52 object-contain
              sm:w-60
              md:w-[min(75%,420px)]
            "
          />

          <div className="mt-3 max-w-md">
            <h1 className="text-sm font-semibold tracking-[0.22em] text-gray-500 uppercase">
              Gestão imobiliária inteligente
            </h1>
          </div>

          <div className="mt-8 hidden h-px w-20 bg-gray-200 md:block" />

          <p className="mt-5 hidden text-xs tracking-wide text-gray-400 md:block">
            VASTA IMÓVEIS · CRM
          </p>
        </div>
      </section>

      {/* LADO DE AUTENTICAÇÃO */}
      <section
        className="
          flex min-h-0 items-center justify-center
          bg-[#050914] px-4 py-8
          sm:px-8
          md:min-h-dvh md:px-10
        "
      >
        <div className="w-full max-w-md">

          {/* Identificação mobile */}
          <div className="mb-7 text-center md:hidden">
            <p className="text-xs font-semibold tracking-[0.25em] text-gray-400 uppercase">
              Área de acesso
            </p>
          </div>

          {/* Card */}
          <form
            onSubmit={handleSubmit}
            className="
              w-full rounded-2xl border border-gray-200/70
              bg-white p-6 shadow-2xl shadow-black/20
              sm:p-8
            "
          >

            {/* Cabeçalho */}
            <div className="mb-7 text-center">
              <div
                className="
                  mx-auto mb-4 flex h-12 w-12 items-center
                  justify-center rounded-xl bg-blue-50 text-blue-600
                "
              >
                <LockKeyhole size={23} />
              </div>

              <h2 className="text-2xl font-bold tracking-tight text-gray-900">
                Bem-vindo de volta
              </h2>

              <p className="mt-2 text-sm text-gray-500">
                Entre com suas credenciais para acessar o CRM.
              </p>
            </div>

            {/* Erro */}
            {erro && (
              <div
                className="
                  mb-5 rounded-lg border border-red-200
                  bg-red-50 px-4 py-3 text-sm text-red-600
                "
              >
                {erro}
              </div>
            )}

            {/* E-mail */}
            <div className="mb-4">
              <label className="mb-1.5 block text-sm font-medium text-gray-700">
                E-mail
              </label>

              <div className="relative">
                <Mail
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  type="email"
                  autoComplete="email"
                  placeholder="seuemail@empresa.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="
                    w-full rounded-lg border border-gray-300
                    bg-white py-3 pl-10 pr-4 text-sm text-gray-900
                    outline-none transition
                    placeholder:text-gray-400
                    hover:border-gray-400
                    focus:border-blue-500 focus:ring-2 focus:ring-blue-100
                  "
                />
              </div>
            </div>

            {/* Senha */}
            <div className="mb-6">
              <label className="mb-1.5 block text-sm font-medium text-gray-700">
                Senha
              </label>

              <div className="relative">
                <LockKeyhole
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Digite sua senha"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="
                    w-full rounded-lg border border-gray-300
                    bg-white py-3 pl-10 pr-12 text-sm text-gray-900
                    outline-none transition
                    placeholder:text-gray-400
                    hover:border-gray-400
                    focus:border-blue-500 focus:ring-2 focus:ring-blue-100
                  "
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
                  className="
                    absolute right-3 top-1/2 -translate-y-1/2
                    text-gray-400 transition hover:text-gray-700
                  "
                >
                  {showPassword
                    ? <EyeOff size={19} />
                    : <Eye size={19} />
                  }
                </button>
              </div>
            </div>

            {/* Botão */}
            <button
              type="submit"
              disabled={loading}
              className="
                w-full rounded-lg bg-blue-600 px-4 py-3
                text-sm font-semibold text-white shadow-sm
                shadow-blue-600/20 transition
                hover:bg-blue-700 active:scale-[0.99]
                disabled:cursor-not-allowed disabled:opacity-60
              "
            >
              {loading ? "Entrando..." : "Entrar na plataforma"}
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-gray-500">
            Vasta Imóveis · Plataforma CRM
          </p>
        </div>
      </section>
    </main>
  );
}
