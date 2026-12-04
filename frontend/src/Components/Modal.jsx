import { useEffect, useId } from "react";
import { twMerge } from "tailwind-merge";

function Modal({
  open,
  setOpen,
  title,
  subtitle,
  preventClose = false,
  showCloseButton = false,
  className,
  children,
}) {
  const titleId = useId();

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape" && !preventClose) {
        setOpen?.(false);
      }
    };

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, preventClose, setOpen]);

  if (!open) return null;

  const handleClose = () => {
    if (!preventClose) {
      setOpen?.(false);
    }
  };

  return (
    <div
      onClick={handleClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby={title ? titleId : undefined}
      className="fixed inset-0 z-100 flex items-center justify-center bg-[#263238]/50 backdrop-blur-[1px] p-3 sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={twMerge(
          "w-full max-w-md max-h-[90vh] overflow-y-auto p-5 bg-[#F9FBFC] rounded-xl shadow-2xl border border-gray-200 animate-scale-in-center [--animation-duration:0.16s]",
          className
        )}
      >
        {(title || showCloseButton) && (
          <div className="flex items-start justify-between gap-3 mb-4">
            <div className="min-w-0">
              {title && (
                <h2
                  id={titleId}
                  className="text-lg sm:text-xl font-bold text-[#263238]"
                >
                  {title}
                </h2>
              )}
              {subtitle && (
                <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
                  {subtitle}
                </p>
              )}
            </div>

            {showCloseButton && (
              <button
                type="button"
                onClick={handleClose}
                disabled={preventClose}
                aria-label="Fechar janela"
                className="shrink-0 w-8 h-8 inline-flex items-center justify-center rounded-lg text-gray-500 hover:bg-gray-200 hover:text-[#263238] transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#155DDD] disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <span aria-hidden="true" className="text-xl leading-none font-bold">
                  &times;
                </span>
              </button>
            )}
          </div>
        )}

        {children}
      </div>
    </div>
  );
}

export default Modal;
