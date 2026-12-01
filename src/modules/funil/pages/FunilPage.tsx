
import { useEffect, useState } from "react";

import CustomChart from "../components/FunnelChart";
import ChartSwitcher from "../components/ChartSwitcher";
import LeadModal from "../components/LeadModal";

import { useFunnel } from "@/app/providers/Funnel/FunnelProvider";
import { useAuth } from "@/app/providers/Auth/AuthProvider";
import { useRole } from "@/app/providers/Role/RoleProvider";

import { PermissionName } from "@/services/permission/permissionTypes";
import { Can } from "@/shared/components/Can";

type ChartType = "funnel" | "pie" | "bar";

function getInitialChartType(): ChartType {
  const saved = localStorage.getItem("chartType");

  if (
    saved === "funnel" ||
    saved === "pie" ||
    saved === "bar"
  ) {
    return saved;
  }

  return "funnel";
}

export default function FunilPage() {

  const [chartType, setChartType] = useState<ChartType>(
    getInitialChartType
  );

  const [modalOpen, setModalOpen] = useState(false);

  const {
    createLead,
    countLeads,
    fetchCountLeads,
    totalLeads
  } = useFunnel();

  const { user } = useAuth();
  const { hasPermission } = useRole();

  const canViewFunnel = hasPermission(PermissionName.LEAD_VIEW);

  // BUSCAR DADOS
  useEffect(() => {
    if (!user?.id) return;

    fetchCountLeads();

  }, [user?.id, fetchCountLeads]);

  // PERSISTIR TIPO DE GRÁFICO
  useEffect(() => {
    localStorage.setItem("chartType", chartType);
  }, [chartType]);

  if (!canViewFunnel) {
    return (
      <div className="
        flex min-h-100 items-center justify-center
        rounded-xl border border-slate-200 bg-white
        p-6 text-center
      ">
        <div>
          <p className="font-semibold text-slate-800">
            Acesso não permitido
          </p>

          <p className="mt-1 text-sm text-slate-500">
            Você não tem permissão para acessar o funil.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="
      mx-auto flex w-full max-w-[1600px]
      flex-col gap-5
    ">

      {/* CABEÇALHO */}
      <header className="
        flex flex-col gap-1
      ">
        <h1 className="text-2xl font-semibold text-slate-900">
          Funil de vendas
        </h1>

        <p className="text-sm text-slate-500">
          Acompanhe a distribuição das oportunidades comerciais.
        </p>
      </header>

      {/* CONTEÚDO */}
      <div className="
        grid grid-cols-1 gap-5
        lg:grid-cols-[minmax(0,1fr)_280px]
        xl:grid-cols-[minmax(0,1fr)_300px]
      ">

        {/* ÁREA DO GRÁFICO */}
        <section className="
          flex min-h-110 min-w-0 flex-col
          rounded-2xl border border-slate-200
          bg-white p-4 shadow-sm
          sm:p-6
        ">

          <div className="
            mb-4 flex flex-wrap items-center
            justify-between gap-2
          ">
            <div>
              <h2 className="font-semibold text-slate-800">
                Distribuição por status
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Visualização das oportunidades no pipeline.
              </p>
            </div>
          </div>

          <div className="
            flex min-h-90 flex-1
            items-center justify-center
          ">
            {countLeads ? (
              <div className="h-full min-h-90 w-full min-w-0">
                <CustomChart
                  data={countLeads}
                  type={chartType}
                />
              </div>
            ) : (
              <div className="
                flex flex-col items-center gap-2
                text-center
              ">
                <div className="
                  h-8 w-8 animate-spin rounded-full
                  border-4 border-slate-200
                  border-t-slate-800
                "/>

                <p className="text-sm text-slate-500">
                  Carregando dados do funil...
                </p>
              </div>
            )}
          </div>

        </section>

        {/* PAINEL LATERAL */}
        <aside className="flex flex-col gap-4">

          {/* SELETOR DE GRÁFICO */}
          <section className="
            rounded-2xl border border-slate-200
            bg-white p-5 shadow-sm
          ">
            <div className="mb-4">
              <h2 className="font-semibold text-slate-800">
                Tipos de visualização
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Escolha como visualizar seus Leads.
              </p>
            </div>

            <ChartSwitcher
              type={chartType}
              setType={setChartType}
            />
          </section>

          {/* NOVO LEAD */}
          <Can permission={PermissionName.LEAD_CREATE}>
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="
                flex w-full items-center justify-center
                gap-2 rounded-xl bg-black px-4 py-3
                text-sm font-medium text-white
                shadow-sm transition-all
                hover:bg-slate-800
                active:scale-[0.98]
              "
            >
              <span className="text-lg leading-none">+</span>
              Novo Lead
            </button>
          </Can>

          {/* TOTAL DE LEADS */}
          <section className="
            rounded-2xl border border-slate-200
            bg-white p-5 shadow-sm
          ">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">
                  Total de Leads
                </p>

                <p className="
                  mt-2 text-3xl font-semibold
                  tracking-tight text-slate-900
                ">
                  {totalLeads?.toLocaleString("pt-BR") ?? "—"}
                </p>
              </div>

              <div className="
                flex h-11 w-11 items-center justify-center
                rounded-xl bg-slate-100 text-slate-700
              ">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/>
                  <circle cx="9" cy="7" r="4"/>
                  <path d="M22 21v-2a4 4 0 0 0-3-3.87"/>
                  <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
                </svg>
              </div>
            </div>

            <div className="
              mt-4 border-t border-slate-100 pt-3
            ">
              <p className="text-xs text-slate-500">
                Leads cadastrados no sistema.
              </p>
            </div>
          </section>

        </aside>

      </div>

      {/* MODAL */}
      <Can permission={PermissionName.LEAD_CREATE}>
        <LeadModal
          open={modalOpen}
          createLead={createLead}
          onClose={() => setModalOpen(false)}
        />
      </Can>

    </div>
  );
}
