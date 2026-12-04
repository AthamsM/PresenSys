export function StudentCard({
  student,
  orderNumber,
  onToggle,
  onJustify,
}) {
  const isJustified = !student.present && Boolean(student.justification);

  return (
    <div className="px-3 sm:px-4 py-3 hover:bg-gray-50/70 transition">
      <div className="flex items-center justify-between gap-2.5 sm:gap-4">
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1">
          <div
            aria-hidden="true"
            className={`shrink-0 flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold ${
              student.present
                ? "bg-green-100 text-green-800"
                : "bg-gray-100 text-gray-600"
            }`}
          >
            {orderNumber}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-baseline gap-x-2">
              <h3 className="font-semibold text-sm text-[#263238] truncate">
                {student.name}
              </h3>
              {student.enrollment && (
                <span className="hidden sm:inline text-xs text-gray-400 font-normal">
                  Mat. {student.enrollment}
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-1.5 mt-1">
              <span
                className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] sm:text-xs font-semibold ${
                  student.present
                    ? "bg-green-100 text-green-800"
                    : "bg-red-100 text-red-800"
                }`}
              >
                {student.present ? "Presente" : "Ausente"}
              </span>

              {isJustified && (
                <span className="inline-flex items-center rounded-full px-2 py-0.5 bg-blue-100 text-[11px] sm:text-xs font-semibold text-[#155DDD]">
                  Justificada
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {!student.present && (
            <button
              type="button"
              onClick={() => onJustify(student)}
              className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap cursor-pointer transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#155DDD] ${
                student.justification
                  ? "bg-blue-50 hover:bg-blue-100 text-[#155DDD] border border-blue-200"
                  : "bg-gray-100 hover:bg-gray-200 text-[#263238] border border-gray-200"
              }`}
            >
              {student.justification ? (
                <>
                  <span className="sm:hidden">Editar</span>
                  <span className="hidden sm:inline">Editar justificativa</span>
                </>
              ) : (
                "Justificar"
              )}
            </button>
          )}

          <button
            type="button"
            role="switch"
            aria-checked={student.present}
            aria-label={
              student.present
                ? `Marcar ${student.name} como ausente`
                : `Marcar ${student.name} como presente`
            }
            onClick={() => onToggle(student.id)}
            className={`relative inline-flex items-center h-7 w-12 sm:h-8 sm:w-14 shrink-0 rounded-full p-1 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#155DDD] focus-visible:ring-offset-2 ${
              student.present ? "bg-[#347D39]" : "bg-gray-300"
            }`}
          >
            <span
              aria-hidden="true"
              className={`inline-block h-5 w-5 sm:h-6 sm:w-6 rounded-full bg-white shadow-sm transform transition-transform ${
                student.present
                  ? "translate-x-5 sm:translate-x-6"
                  : "translate-x-0"
              }`}
            />
          </button>
        </div>
      </div>

      {isJustified && (
        <p className="text-xs text-gray-600 mt-1.5 pl-10 sm:pl-11 break-words">
          <span className="font-medium text-gray-500">Motivo:</span>{" "}
          {student.justification}
        </p>
      )}
    </div>
  );
}
