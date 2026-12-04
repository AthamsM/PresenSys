import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import API from "../../Controller/Api.jsx";
import Button from "../../Components/Button.jsx";

function getTodayDateString() {
  const today = new Date();
  return (
    `${today.getFullYear()}-` +
    `${String(today.getMonth() + 1).padStart(2, "0")}-` +
    `${String(today.getDate()).padStart(2, "0")}`
  );
}

export default function Classes() {
  const navigate = useNavigate();

  const [classes, setClasses] = useState([]);
  const [attendanceStatus, setAttendanceStatus] = useState({});
  const [selectedFilter, setSelectedFilter] = useState("Todos");
  const [loading, setLoading] = useState(true);
  const [loadingStatus, setLoadingStatus] = useState(true);
  const [error, setError] = useState(false);
  const [reloadTick, setReloadTick] = useState(0);

  const loadClasses = () => {
    setLoading(true);
    setLoadingStatus(true);
    setError(false);
    setReloadTick((prev) => prev + 1);
  };

  useEffect(() => {
    let active = true;

    async function fetchClasses() {
      try {
        const res = await API.get("/class");
        if (!active) return;

        const list = res.data || [];
        setClasses(list);
        setLoading(false);

        const date = getTodayDateString();
        const status = {};

        await Promise.all(
          list.map(async (turma) => {
            try {
              const checkResponse = await API.get(
                `/attendances/check/${turma.id}/${date}`
              );
              status[turma.id] = Boolean(checkResponse.data?.alreadyTaken);
            } catch {
              status[turma.id] = false;
            }
          })
        );

        if (active) {
          setAttendanceStatus(status);
        }
      } catch {
        if (!active) return;
        setError(true);
        setLoading(false);
        toast.error("Não foi possível carregar as turmas.", {
          id: "classesError",
        });
      } finally {
        if (active) {
          setLoadingStatus(false);
        }
      }
    }

    fetchClasses();
    return () => {
      active = false;
    };
  }, [reloadTick]);

  const filters = useMemo(() => {
    const uniqueGrades = [...new Set(classes.map((item) => item.grade))];
    return ["Todos", ...uniqueGrades];
  }, [classes]);

  const filteredClasses = useMemo(() => {
    if (selectedFilter === "Todos") return classes;
    return classes.filter((item) => item.grade === selectedFilter);
  }, [classes, selectedFilter]);

  const takenCount = useMemo(
    () => classes.filter((item) => attendanceStatus[item.id]).length,
    [classes, attendanceStatus]
  );

  return (
    <div className="h-full flex flex-col gap-4 overflow-hidden">
      <div className="shrink-0 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#263238]">
            Turmas
          </h1>
          <p className="text-xs sm:text-sm text-gray-500">
            Selecione uma turma para registrar ou atualizar a chamada de hoje.
          </p>
        </div>

        {!loading && classes.length > 0 && (
          <div className="inline-flex items-center gap-2 self-start sm:self-auto px-3 py-1.5 rounded-full bg-blue-50 border border-blue-200 text-xs sm:text-sm font-semibold text-[#155DDD]">
            {loadingStatus ? (
              <span>Verificando chamadas de hoje...</span>
            ) : (
              <span>
                {takenCount} de {classes.length} chamadas realizadas hoje
              </span>
            )}
          </div>
        )}
      </div>

      {!loading && filters.length > 1 && (
        <div
          role="group"
          aria-label="Filtrar turmas por série"
          className="shrink-0 flex flex-wrap gap-2"
        >
          {filters.map((grade) => {
            const active = selectedFilter === grade;
            return (
              <Button
                key={grade}
                type="button"
                aria-pressed={active}
                onClick={() => setSelectedFilter(grade)}
                className={`px-3.5 py-1.5 text-xs sm:text-sm font-semibold rounded-lg border transition ${
                  active
                    ? "bg-[#155DDD] text-white border-[#155DDD] hover:bg-[#0A5DE4]"
                    : "bg-white text-[#263238] border-gray-300 hover:bg-gray-100"
                }`}
              >
                {grade}
              </Button>
            );
          })}
        </div>
      )}

      <div className="flex-1 min-h-0 overflow-y-auto pr-1 pb-2 scrollbar-thumb-[#155DDD]/80 scrollbar-track-[#99A1AF]/10 scrollbar-thin">
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="border border-gray-200 bg-white rounded-xl overflow-hidden shadow-sm animate-pulse"
              >
                <div className="bg-blue-50 p-4 space-y-2">
                  <div className="h-5 w-28 bg-blue-200/70 rounded" />
                  <div className="h-4 w-36 bg-blue-200/50 rounded" />
                </div>
                <div className="p-4 space-y-4">
                  <div className="h-4 w-24 bg-gray-200 rounded" />
                  <div className="h-9 w-full bg-gray-200 rounded-lg" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="bg-white border border-gray-200 rounded-xl p-8 text-center space-y-3">
            <p className="text-base font-semibold text-[#263238]">
              Não foi possível carregar as turmas.
            </p>
            <p className="text-sm text-gray-500">
              Verifique sua conexão e tente novamente.
            </p>
            <Button
              type="button"
              variant="primary"
              onClick={loadClasses}
              className="px-5 py-2 text-sm"
            >
              Tentar novamente
            </Button>
          </div>
        ) : filteredClasses.length === 0 ? (
          <div className="bg-white border border-gray-200 rounded-xl p-8 text-center space-y-2">
            <p className="text-base font-semibold text-[#263238]">
              Nenhuma turma encontrada
            </p>
            <p className="text-sm text-gray-500">
              {selectedFilter === "Todos"
                ? "Ainda não há turmas cadastradas no sistema."
                : `Não há turmas cadastradas para "${selectedFilter}".`}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredClasses.map((turma) => {
              const alreadyTaken = Boolean(attendanceStatus[turma.id]);
              const studentCount = turma._count?.students ?? 0;

              return (
                <article
                  key={turma.id}
                  onClick={() => navigate(`/attendance?id=${turma.id}`)}
                  className="group border border-gray-200 bg-[#FFFFFC] shadow-sm hover:shadow-md hover:border-[#155DDD]/50 rounded-xl overflow-hidden flex flex-col justify-between transition cursor-pointer"
                >
                  <div className="bg-blue-50/90 px-4 py-3.5 border-b border-blue-100">
                    <h2 className="text-base font-bold text-[#263238]">
                      {turma.grade} {turma.name}
                    </h2>

                    <div className="mt-2">
                      {loadingStatus ? (
                        <span className="inline-block h-5 w-32 bg-blue-200/60 rounded-full animate-pulse" />
                      ) : alreadyTaken ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-green-100 text-green-800">
                          <span
                            aria-hidden="true"
                            className="w-1.5 h-1.5 rounded-full bg-green-600"
                          />
                          Chamada realizada hoje
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800">
                          <span
                            aria-hidden="true"
                            className="w-1.5 h-1.5 rounded-full bg-amber-500"
                          />
                          Chamada pendente hoje
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="p-4 flex flex-col gap-4">
                    <div className="flex items-center text-sm text-gray-600">
                      <img
                        src="/icons/user.svg"
                        alt=""
                        aria-hidden="true"
                        className="w-5 h-5 mr-1.5"
                      />
                      <span>
                        {studentCount} {studentCount === 1 ? "aluno" : "alunos"}
                      </span>
                    </div>

                    <Button
                      type="button"
                      variant={alreadyTaken ? "secondary" : "primary"}
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/attendance?id=${turma.id}`);
                      }}
                      className="w-full py-2 text-xs sm:text-sm font-bold"
                    >
                      {alreadyTaken ? "Editar chamada" : "Abrir chamada"}
                    </Button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
