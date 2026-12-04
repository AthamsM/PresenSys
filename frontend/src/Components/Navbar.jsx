export default function Navbar({ alter, isSidebarOpen }) {
  return (
    <header className="flex lg:hidden justify-between items-center border-b px-3 py-1.5 border-gray-200 bg-[#FFFFFC] shrink-0 z-20">
      <button
        type="button"
        onClick={alter}
        aria-label={isSidebarOpen ? "Fechar menu lateral" : "Abrir menu lateral"}
        aria-expanded={isSidebarOpen}
        className="hover:bg-gray-100 active:bg-gray-200 rounded-lg p-2 cursor-pointer transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#155DDD]"
      >
        <img
          src="/icons/bars-solid.svg"
          alt=""
          aria-hidden="true"
          className="w-6 h-6"
        />
      </button>

      <div className="pt-0.5">
        <img
          src="/images/logo-name.svg"
          alt="PresenSys"
          className="w-[10.5rem] sm:w-[12rem]"
        />
      </div>

      <div className="p-1">
        <img
          src="/images/favicon.svg"
          alt=""
          aria-hidden="true"
          className="w-9 h-9"
        />
      </div>
    </header>
  );
}
