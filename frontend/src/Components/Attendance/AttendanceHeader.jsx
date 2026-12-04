import Button from "../Button";

function formatTodayFull() {
  const today = new Date();
  const formatted = today.toLocaleDateString("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  return formatted.charAt(0).toUpperCase() + formatted.slice(1);
}

export function AttendanceHeader({
  nameClass,
  alreadyTaken,
  hasUnsavedChanges,
  loading,
  onBack,
}) {
  return (
    <div className="shrink-0 flex flex-col gap-2.5">
      <div className="flex flex-wrap items-center gap-2.5 text-sm text-gray-500">
        <Button
          type="button"
          variant="secondary"
          onClick={onBack}
          className="min-h-10 px-4 py-2 gap-2 text-sm text-[#155DDD] hover:bg-blue-50 hover:border-[#155DDD]/50 font-bold"
        >
          <img
            src="/icons/back-arrow.svg"
            alt=""
            aria-hidden="true"
            className="w-5 h-5"
          />
          <span>Voltar para Turmas</span>
        </Button>

        {nameClass && (
          <div className="hidden sm:flex items-center gap-2 min-w-0">
            <span aria-hidden="true" className="text-gray-300">
              /
            </span>
            <span className="font-medium text-gray-600 truncate">
              {nameClass}
            </span>
          </div>
        )}
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          {loading ? (
            <div className="h-7 w-40 bg-gray-200 rounded animate-pulse" />
          ) : (
            <h1 className="text-xl sm:text-2xl font-bold text-[#263238]">
              {nameClass || "Chamada"}
            </h1>
          )}
          <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
            {formatTodayFull()}
          </p>
        </div>

        {!loading && (
          <div className="flex flex-wrap items-center gap-2">
            {alreadyTaken ? (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-800">
                <span
                  aria-hidden="true"
                  className="w-1.5 h-1.5 rounded-full bg-green-600"
                />
                Editando chamada de hoje
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-100 text-[#155DDD]">
                <span
                  aria-hidden="true"
                  className="w-1.5 h-1.5 rounded-full bg-[#155DDD]"
                />
                Nova chamada de hoje
              </span>
            )}

            {hasUnsavedChanges && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-800">
                Alterações não salvas
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
