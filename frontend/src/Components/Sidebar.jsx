import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Button from "./Button";
import Modal from "./Modal";
import { getLoggedUser } from "../Utils/auth";
import { useUnsavedChanges } from "../Context/useUnsavedChanges";

const ROLE_LABELS = {
  ADMIN: "Administrador",
  MONITOR: "Monitor",
  MONITORA: "Monitora",
};

export default function Sidebar({ onNavigate }) {
  const navigate = useNavigate();
  const location = useLocation();
  const user = getLoggedUser();
  const { hasUnsavedChanges, setHasUnsavedChanges } = useUnsavedChanges();

  const [logoutModalOpen, setLogoutModalOpen] = useState(false);
  const [pendingRoute, setPendingRoute] = useState(null);

  const options = [
    {
      name: "Painel",
      icon: "/icons/chart.svg",
      route: "/dashboard",
      matchPaths: ["/dashboard"],
    },
    {
      name: "Turmas",
      icon: "/icons/class.svg",
      route: "/classes",
      matchPaths: ["/classes", "/attendance"],
    },
    {
      name: "Relatórios",
      icon: "/icons/report-menu.svg",
      route: "/reports",
      matchPaths: ["/reports"],
    },
    {
      name: "Justificativas",
      icon: "/icons/user.svg",
      route: "/students",
      matchPaths: ["/students"],
    },
  ];

  const isRouteActive = (matchPaths) =>
    matchPaths.some(
      (path) =>
        location.pathname === path || location.pathname.startsWith(`${path}/`)
    );

  const handleNavigate = (route) => {
    if (location.pathname === route) {
      onNavigate?.();
      return;
    }

    if (hasUnsavedChanges) {
      setPendingRoute(route);
      return;
    }

    onNavigate?.();
    navigate(route);
  };

  const confirmDiscardAndNavigate = () => {
    const target = pendingRoute;
    setPendingRoute(null);
    setHasUnsavedChanges(false);
    onNavigate?.();
    if (target) {
      navigate(target);
    }
  };

  const confirmLogout = () => {
    setLogoutModalOpen(false);
    setHasUnsavedChanges(false);
    onNavigate?.();
    navigate("/logout");
  };

  return (
    <>
      <aside
        aria-label="Navegação principal"
        className="fixed lg:sticky top-0 left-0 h-screen w-56 shrink-0 border-r border-gray-200 bg-[#FFFFFC] z-40 shadow-lg lg:shadow-none animate-slide-in-left lg:animate-none"
      >
        <div className="h-full flex flex-col justify-between">
          <div className="flex justify-center items-center py-4 px-3 border-b border-gray-200">
            <img src="/images/logo-h.svg" alt="PresenSys" className="w-[10rem]" />
          </div>

          <div className="flex-1 overflow-y-auto py-4 px-2.5">
            <p className="text-xs font-bold uppercase tracking-wider px-2.5 text-gray-500 mb-2">
              Menu
            </p>

            <nav className="flex flex-col gap-1">
              {options.map((item) => {
                const active = isRouteActive(item.matchPaths);

                return (
                  <button
                    key={item.route}
                    type="button"
                    aria-current={active ? "page" : undefined}
                    onClick={() => handleNavigate(item.route)}
                    className={`w-full px-3 py-2.5 rounded-lg flex gap-3 items-center text-left transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#155DDD] ${
                      active
                        ? "bg-blue-50 text-[#155DDD] font-bold border-l-4 border-[#155DDD]"
                        : "text-[#263238] hover:bg-gray-100 font-medium"
                    }`}
                  >
                    <img
                      src={item.icon}
                      alt=""
                      aria-hidden="true"
                      className="w-6 h-6 shrink-0"
                    />
                    <span className="text-[0.95rem] truncate">{item.name}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="p-3 border-t border-gray-200 space-y-2.5 bg-[#F9FBFC]">
            {user && (
              <div className="px-2 py-1.5 rounded-lg bg-white border border-gray-200">
                <p className="text-sm font-semibold text-[#263238] truncate">
                  {user.name}
                </p>
                <p className="text-xs text-gray-500 truncate">
                  {ROLE_LABELS[user.role] || user.role || user.email}
                </p>
              </div>
            )}

            <Button
              type="button"
              onClick={() => setLogoutModalOpen(true)}
              className="w-full py-2 px-3 flex justify-center items-center gap-x-2 bg-red-50 hover:bg-[#C10007] text-[#C10007] hover:text-white border border-red-200 hover:border-[#C10007] rounded-lg text-sm font-bold transition"
            >
              <svg
                viewBox="0 0 640 640"
                aria-hidden="true"
                className="size-5 fill-current"
              >
                <path d="M569 337C578.4 327.6 578.4 312.4 569 303.1L425 159C418.1 152.1 407.8 150.1 398.8 153.8C389.8 157.5 384 166.3 384 176L384 256L272 256C245.5 256 224 277.5 224 304L224 336C224 362.5 245.5 384 272 384L384 384L384 464C384 473.7 389.8 482.5 398.8 486.2C407.8 489.9 418.1 487.9 425 481L569 337zM224 160C241.7 160 256 145.7 256 128C256 110.3 241.7 96 224 96L160 96C107 96 64 139 64 192L64 448C64 501 107 544 160 544L224 544C241.7 544 256 529.7 256 512C256 494.3 241.7 480 224 480L160 480C142.3 480 128 465.7 128 448L128 192C128 174.3 142.3 160 160 160L224 160z" />
              </svg>
              <span>Sair</span>
            </Button>
          </div>
        </div>
      </aside>

      <Modal
        open={logoutModalOpen}
        setOpen={setLogoutModalOpen}
        showCloseButton
        title="Encerrar sessão?"
        subtitle={
          hasUnsavedChanges
            ? "Você possui alterações não salvas na chamada atual. Ao sair, essas alterações serão perdidas."
            : "Você precisará fazer login novamente para acessar o sistema."
        }
        className="max-w-sm"
      >
        <div className="flex gap-2.5 pt-2">
          <Button
            type="button"
            variant="secondary"
            onClick={() => setLogoutModalOpen(false)}
            className="flex-1 text-sm"
          >
            Cancelar
          </Button>
          <Button
            type="button"
            variant="danger"
            onClick={confirmLogout}
            className="flex-1 text-sm"
          >
            Sair da conta
          </Button>
        </div>
      </Modal>

      <Modal
        open={Boolean(pendingRoute)}
        setOpen={(isOpen) => {
          if (!isOpen) setPendingRoute(null);
        }}
        showCloseButton
        title="Alterações não salvas"
        subtitle="Você modificou a chamada atual e ainda não salvou. Deseja sair mesmo assim?"
        className="max-w-sm"
      >
        <div className="flex gap-2.5 pt-2">
          <Button
            type="button"
            variant="secondary"
            onClick={() => setPendingRoute(null)}
            className="flex-1 text-sm"
          >
            Continuar editando
          </Button>
          <Button
            type="button"
            variant="danger"
            onClick={confirmDiscardAndNavigate}
            className="flex-1 text-sm"
          >
            Sair sem salvar
          </Button>
        </div>
      </Modal>
    </>
  );
}
