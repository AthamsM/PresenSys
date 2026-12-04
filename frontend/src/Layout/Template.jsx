import { useEffect, useState } from "react";
import Navbar from "../Components/Navbar";
import Sidebar from "../Components/Sidebar";

function Template({ children }) {
  const [isDesktop, setIsDesktop] = useState(() => window.innerWidth > 1024);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      const desktop = window.innerWidth > 1024;
      setIsDesktop(desktop);
      if (desktop) {
        setMobileMenuOpen(false);
      }
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setMobileMenuOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileMenuOpen]);

  const toggleSidebar = () => {
    if (!isDesktop) {
      setMobileMenuOpen((prev) => !prev);
    }
  };

  const closeMobileSidebar = () => {
    if (!isDesktop) {
      setMobileMenuOpen(false);
    }
  };

  const showSidebar = isDesktop || mobileMenuOpen;

  return (
    <div className="h-screen w-full bg-[#F9FBFC] flex overflow-hidden">
      {showSidebar && <Sidebar onNavigate={closeMobileSidebar} />}

      {!isDesktop && mobileMenuOpen && (
        <div
          aria-hidden="true"
          onClick={closeMobileSidebar}
          className="fixed inset-0 bg-[#263238]/50 z-30 transition-opacity"
        />
      )}

      <div className="flex-1 min-w-0 h-screen relative flex flex-col overflow-hidden">
        <Navbar alter={toggleSidebar} isSidebarOpen={mobileMenuOpen} />

        <main className="p-3 sm:p-5 flex-1 min-h-0 min-w-0 overflow-hidden">
          {children}
        </main>
      </div>
    </div>
  );
}

export default Template;
