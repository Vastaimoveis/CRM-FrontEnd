
import { NavLink } from "react-router-dom";
import { useAuth } from "@/app/providers/Auth/AuthProvider";
import logo from "/logo.png";

import { useEffect, useRef, useState } from "react";

import UserDropdown from "./Notifications/userDropdown";
import NotificationDropdown from "./Notifications/NotificationDropdown";

import { Can } from "./Can";
import { PermissionName } from "@/services/permission/permissionTypes";

export default function Header() {
  const { user, visualUser, setVisualUser, logout } = useAuth();

  const [openDropdown, setOpenDropdown] = useState(false);
  const [openDropdownVisual, setOpenDropdownVisual] = useState(false);
  const [openMobileMenu, setOpenMobileMenu] = useState(false);

  const dropdownRef = useRef<HTMLDivElement>(null);

  const navItemClass = ({ isActive }: { isActive: boolean }) =>
    `
      flex items-center px-3 py-2 text-sm font-medium
      whitespace-nowrap transition-colors
      ${isActive
      ? "text-black bg-slate-100 rounded-lg"
      : "text-slate-500 hover:text-black hover:bg-slate-50 rounded-lg"
    }
    `;

  const mobileNavItemClass = ({ isActive }: { isActive: boolean }) =>
    `
      flex w-full items-center rounded-lg px-4 py-3
      text-sm font-medium transition-colors
      ${isActive
      ? "bg-slate-100 text-black"
      : "text-slate-600 hover:bg-slate-50 hover:text-black"
    }
    `;

  function closeMobileMenu() {
    setOpenMobileMenu(false);
  }

  function renderNavigation(mobile = false) {
    const itemClass = mobile ? mobileNavItemClass : navItemClass;

    return (
      <>
        <NavLink
          to="/home"
          className={itemClass}
          onClick={closeMobileMenu}
        >
          Home
        </NavLink>

        <NavLink
          to="/funil"
          className={itemClass}
          onClick={closeMobileMenu}
        >
          Funil
        </NavLink>

        <NavLink
          to="/leads"
          className={itemClass}
          onClick={closeMobileMenu}
        >
          Leads
        </NavLink>

        <NavLink
          to="/follow"
          className={itemClass}
          onClick={closeMobileMenu}
        >
          Follow-ups
        </NavLink>

        <NavLink
          to="/oportunidades"
          className={itemClass}
          onClick={closeMobileMenu}
        >
          Oportunidades
        </NavLink>

        <Can permission={PermissionName.USER_VIEW}>
          <NavLink
            to="/corretores"
            className={itemClass}
            onClick={closeMobileMenu}
          >
            Corretores
          </NavLink>
        </Can>

        <Can permission={PermissionName.SCRIPT_VIEW}>
          <NavLink
            to="/scripts"
            className={itemClass}
            onClick={closeMobileMenu}
          >
            Scripts
          </NavLink>
        </Can>
        <Can permission={PermissionName.DOCUMENT_VIEW}>
          <NavLink
            to="/documentos"
            className={itemClass}
            onClick={closeMobileMenu}
          >Documentos</NavLink>
        </Can>
      </>
    );
  }

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setOpenDropdown(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <header className="relative z-40 w-full border-b border-slate-200 bg-white">

      <section className="
        flex h-16 items-center justify-between
        gap-4 px-4 sm:px-6
      ">

        {/* LOGO */}
        <NavLink to="/home" className="shrink-0">
          <img
            className="h-11 w-auto object-contain"
            src={logo}
            alt="Logo da Vasta Imóveis"
          />
        </NavLink>

        {/* NAVEGAÇÃO DESKTOP */}
        <nav className="
          hidden xl:flex flex-1 items-center
          justify-center gap-1
        ">
          {renderNavigation()}
        </nav>

        {/* AÇÕES */}
        <div className="flex shrink-0 items-center gap-3">

          <NotificationDropdown />

          <div ref={dropdownRef}>
            <UserDropdown
              dropdownRef={dropdownRef}
              logout={logout}
              openDropdown={openDropdown}
              setOpenDropdown={setOpenDropdown}
              user={user}
            />
          </div>

          {/* USUÁRIO EM VISUALIZAÇÃO */}
          {visualUser && (
            <div className="relative hidden sm:block">
              <button
                type="button"
                onClick={() => setOpenDropdownVisual(prev => !prev)}
                className="
                  rounded-lg border border-slate-200
                  bg-slate-50 px-3 py-2
                  text-xs font-medium text-slate-700
                  transition hover:bg-slate-100
                "
              >
                Visualizando: {visualUser.nome}
              </button>

              {openDropdownVisual && (
                <div className="
                  absolute right-0 top-full mt-2
                  z-50 w-40 overflow-hidden
                  rounded-lg border border-slate-200
                  bg-white shadow-lg
                ">
                  <button
                    type="button"
                    onClick={() => {
                      setVisualUser(null);
                      setOpenDropdownVisual(false);
                    }}
                    className="
                      w-full px-4 py-2.5 text-left
                      text-sm text-slate-600
                      transition hover:bg-slate-50
                    "
                  >
                    Sair da visualização
                  </button>
                </div>
              )}
            </div>
          )}

          {/* BOTÃO MOBILE */}
          <button
            type="button"
            aria-label={openMobileMenu ? "Fechar menu" : "Abrir menu"}
            aria-expanded={openMobileMenu}
            onClick={() => setOpenMobileMenu(prev => !prev)}
            className="
              flex h-10 w-10 items-center justify-center
              rounded-lg border border-slate-200
              text-slate-700 transition
              hover:bg-slate-50 xl:hidden
            "
          >
            {openMobileMenu ? (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="21"
                height="21"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              >
                <path d="M18 6 6 18" />
                <path d="m6 6 12 12" />
              </svg>
            ) : (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="21"
                height="21"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              >
                <path d="M4 6h16" />
                <path d="M4 12h16" />
                <path d="M4 18h16" />
              </svg>
            )}
          </button>

        </div>
      </section>

      {/* MENU MOBILE / TABLET */}
      {openMobileMenu && (
        <div className="
          absolute left-0 top-full z-50
          w-full border-b border-slate-200
          bg-white px-4 py-3 shadow-lg
          xl:hidden
        ">

          <nav className="flex flex-col gap-1">
            {renderNavigation(true)}
          </nav>

          {/* VISUALIZAÇÃO DE USUÁRIO */}
          {visualUser && (
            <div className="mt-3 border-t border-slate-100 pt-3 sm:hidden">
              <p className="mb-2 text-xs text-slate-500">
                Visualizando: {visualUser.nome}
              </p>

              <button
                type="button"
                onClick={() => {
                  setVisualUser(null);
                  setOpenDropdownVisual(false);
                  closeMobileMenu();
                }}
                className="
                  w-full rounded-lg px-4 py-2
                  text-left text-sm text-slate-600
                  hover:bg-slate-50
                "
              >
                Sair da visualização
              </button>
            </div>
          )}

        </div>
      )}

    </header>
  );
}
