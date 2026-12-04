import { useEffect, useMemo, useState } from "react";
import { toast } from "react-hot-toast";
import API from "../../Controller/Api";
import Button from "../../Components/Button";
import Input from "../../Components/Input";
import JustificationModal from "../../Components/JustificationModal";
import { formatDate } from "../../Utils/formatDate";

function toISODate(date) {
  return (
    `${date.getFullYear()}-` +
    `${String(date.getMonth() + 1).padStart(2, "0")}-` +
    `${String(date.getDate()).padStart(2, "0")}`
  );
}

function getPresetPeriod(preset) {
  const today = new Date();
  const start = new Date(today);

  if (preset === "month") {
    start.setDate(1);
  } else if (preset === "7days") {
    start.setDate(today.getDate() - 6);
  } else if (preset === "30days") {
    start.setDate(today.getDate() - 29);
  }

  return {
    startDate: toISODate(start),
    endDate: toISODate(today),
  };
}

function Students() {
  const [registration, setRegistration] = useState("");
  const [student, setStudent] = useState(null);

  // Busca assistida por turma/nome (reduz necessidade de decorar matrícula)
  const [showAssistedSearch, setShowAssistedSearch] = useState(false);
  const [classes, setClasses] = useState([]);
  const [selectedClassId, setSelectedClassId] = useState("");
  const [classStudents, setClassStudents] = useState([]);
  const [loadingClassStudents, setLoadingClassStudents] = useState(false);

  const [filter, setFilter] = useState(() => getPresetPeriod("month"));
  const [appliedPeriod, setAppliedPeriod] = useState(null);
  const [periodDirty, setPeriodDirty] = useState(false);

  const [fouls, setFouls] = useState([]);
  const [loadingStudent, setLoadingStudent] = useState(false);
  const [loadingFouls, setLoadingFouls] = useState(false);
  const [saving, setSaving] = useState(false);

  const [hasSearched, setHasSearched] = useState(false);
  const [selectedFoul, setSelectedFoul] = useState(null);

  useEffect(() => {
    if (!showAssistedSearch || classes.length > 0) return;

    API.get("/class")
      .then((res) => setClasses(res.data || []))
      .catch(() => {
        toast.error("Não foi possível carregar as turmas para busca assistida.");
      });
  }, [showAssistedSearch, classes.length]);

  async function handleSelectClass(classId) {
    setSelectedClassId(classId);
    setClassStudents([]);
    if (!classId) return;

    setLoadingClassStudents(true);
    try {
      const { data } = await API.get(`/class/${classId}`);
      setClassStudents(data.students || []);
    } catch {
      toast.error("Não foi possível carregar os alunos desta turma.");
    } finally {
      setLoadingClassStudents(false);
    }
  }

  async function findStudentByEnrollment(targetEnrollment) {
    const trimmed = (targetEnrollment ?? registration).trim();

    if (!trimmed) {
      toast.error("Informe o número de matrícula do aluno.", {
        id: "studentSearchError",
      });
      return;
    }

    setLoadingStudent(true);

    try {
      const { data } = await API.get(`/students/${trimmed}`);
      const { data: classData } = await API.get(`/class/${data.classId}`);

      const defaultPeriod = getPresetPeriod("month");

      setRegistration(trimmed);
      setStudent({
        ...data,
        nameClass: classData.name,
        gradeClass: classData.grade,
      });

      setFouls([]);
      setFilter(defaultPeriod);
      setAppliedPeriod(null);
      setPeriodDirty(false);
      setHasSearched(false);
      setSelectedFoul(null);
    } catch {
      setStudent(null);
      setFouls([]);
      setHasSearched(false);
      toast.error("Aluno não encontrado. Confira a matrícula informada.", {
        id: "studentNotFound",
      });
    } finally {
      setLoadingStudent(false);
    }
  }

  function handleSearchSubmit(event) {
    event.preventDefault();
    findStudentByEnrollment(registration);
  }

  function handleClearStudent() {
    setRegistration("");
    setStudent(null);
    setFouls([]);
    setHasSearched(false);
    setAppliedPeriod(null);
    setPeriodDirty(false);
    setSelectedFoul(null);
  }

  async function findFouls(event) {
    event?.preventDefault();

    if (!student) {
      toast.error("Busque um aluno primeiro.");
      return;
    }

    if (!filter.startDate || !filter.endDate) {
      toast.error("Informe a data inicial e a data final.", {
        id: "studentDateError",
      });
      return;
    }

    if (filter.startDate > filter.endDate) {
      toast.error("A data inicial não pode ser maior que a data final.", {
        id: "studentDateError",
      });
      return;
    }

    setLoadingFouls(true);
    setHasSearched(true);

    try {
      const { data } = await API.get("/reports/foul-student", {
        params: {
          id: student.id,
          startDate: filter.startDate,
          endDate: filter.endDate,
        },
      });

      setFouls(data.foul || []);
      setAppliedPeriod({
        startDate: filter.startDate,
        endDate: filter.endDate,
      });
      setPeriodDirty(false);
    } catch {
      setFouls([]);
      toast.error("Não foi possível buscar as faltas do aluno.", {
        id: "studentFoulsError",
      });
    } finally {
      setLoadingFouls(false);
    }
  }

  function handleFilterChange(field, value) {
    setFilter((currentFilter) => ({
      ...currentFilter,
      [field]: value,
    }));
    if (hasSearched) {
      setPeriodDirty(true);
    }
  }

  function applyPreset(preset) {
    setFilter(getPresetPeriod(preset));
    if (hasSearched) {
      setPeriodDirty(true);
    }
  }

  async function saveJustification(finalJustification) {
    if (!selectedFoul || !student) return;

    setSaving(true);

    try {
      const date = selectedFoul.date.toString().split("T")[0];

      const payload = {
        classId: student.classId,
        date,
        attendance: [
          {
            studentId: student.id,
            present: false,
            justification: finalJustification,
          },
        ],
      };

      await API.post("/attendances/", payload);

      setFouls((currentFouls) =>
        currentFouls.map((foul) => {
          const foulDate = foul.date.toString().split("T")[0];
          const selectedDate = selectedFoul.date.toString().split("T")[0];

          if (foul.id === selectedFoul.id && foulDate === selectedDate) {
            return {
              ...foul,
              justification: finalJustification,
              excusedAbsence: finalJustification,
            };
          }

          return foul;
        })
      );

      toast.success(
        finalJustification
          ? "Falta justificada com sucesso!"
          : "Justificativa removida com sucesso!",
        { id: "saveJustification", duration: 2500 }
      );

      setSelectedFoul(null);
    } catch {
      toast.error("Não foi possível atualizar a falta. Tente novamente.", {
        id: "saveJustificationError",
      });
    } finally {
      setSaving(false);
    }
  }

  const foulsSummary = useMemo(() => {
    const justified = fouls.filter((foul) =>
      Boolean(foul.justification || foul.excusedAbsence)
    ).length;
    return {
      total: fouls.length,
      justified,
      pending: fouls.length - justified,
    };
  }, [fouls]);

  return (
    <div className="h-full flex flex-col gap-4 overflow-hidden">
      <div className="shrink-0">
        <h1 className="text-xl sm:text-2xl font-bold text-[#263238]">
          Justificativas de Faltas
        </h1>
        <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
          Consulte as faltas de um aluno por período e adicione, edite ou remova
          justificativas.
        </p>
      </div>

      {/* Busca do Aluno (fixa no topo) */}
      <section className="shrink-0 bg-[#FFFFFC] border border-gray-200 shadow-sm rounded-xl p-4 sm:p-5 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h2 className="font-bold text-base sm:text-lg text-[#263238]">
            Buscar aluno
          </h2>
          <button
            type="button"
            onClick={() => setShowAssistedSearch((prev) => !prev)}
            className="text-xs sm:text-sm font-semibold text-[#155DDD] hover:underline self-start sm:self-auto cursor-pointer"
          >
            {showAssistedSearch
              ? "Ocultar busca por turma"
              : "Não sabe a matrícula? Buscar por turma"}
          </button>
        </div>

        <form
          onSubmit={handleSearchSubmit}
          className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-end"
        >
          <div className="flex flex-col gap-1 flex-1">
            <label
              htmlFor="student-enrollment"
              className="text-xs sm:text-sm font-semibold text-[#263238]"
            >
              Matrícula
            </label>
            <Input
              id="student-enrollment"
              type="text"
              value={registration}
              onChange={(e) => setRegistration(e.target.value)}
              placeholder="Ex.: 202600001"
              className="h-10 bg-white"
              rightIcon={
                registration ? (
                  <button
                    type="button"
                    onClick={handleClearStudent}
                    aria-label="Limpar matrícula"
                    className="w-6 h-6 text-gray-400 hover:text-gray-700 cursor-pointer"
                  >
                    &times;
                  </button>
                ) : null
              }
            />
          </div>

          <Button
            type="submit"
            variant="primary"
            disabled={loadingStudent}
            className="h-10 px-6 text-sm font-bold gap-2"
          >
            {loadingStudent ? (
              <>
                <span
                  aria-hidden="true"
                  className="inline-block w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin"
                />
                <span>Buscando...</span>
              </>
            ) : (
              "Buscar"
            )}
          </Button>
        </form>

        {showAssistedSearch && (
          <div className="pt-3 border-t border-gray-100 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="flex flex-col gap-1">
              <label
                htmlFor="assisted-class"
                className="text-xs font-semibold text-gray-600"
              >
                Selecione a turma
              </label>
              <select
                id="assisted-class"
                value={selectedClassId}
                onChange={(e) => handleSelectClass(e.target.value)}
                className="h-10 border border-gray-300 bg-white rounded-lg px-2.5 py-0 text-sm leading-none text-[#263238] outline-none focus:border-[#155DDD]"
              >
                <option value="">Escolha uma turma...</option>
                {classes.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.grade} {item.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <label
                htmlFor="assisted-student"
                className="text-xs font-semibold text-gray-600"
              >
                Selecione o aluno
              </label>
              <select
                id="assisted-student"
                disabled={!selectedClassId || loadingClassStudents}
                defaultValue=""
                onChange={(e) => {
                  if (e.target.value) {
                    findStudentByEnrollment(e.target.value);
                  }
                }}
                className="h-10 border border-gray-300 bg-white rounded-lg px-2.5 py-0 text-sm leading-none text-[#263238] outline-none focus:border-[#155DDD] disabled:bg-gray-100 disabled:text-gray-400"
              >
                <option value="">
                  {loadingClassStudents
                    ? "Carregando alunos..."
                    : "Escolha um aluno..."}
                </option>
                {classStudents.map((item) => (
                  <option key={item.id} value={item.enrollment}>
                    {item.name} ({item.enrollment})
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}
      </section>

      {/* Área rolável para dados do aluno, período e faltas */}
      <div className="flex-1 min-h-0 overflow-y-auto pr-1 pb-2 space-y-4 scrollbar-thumb-[#155DDD]/80 scrollbar-track-[#99A1AF]/10 scrollbar-thin">
        {!student && (
          <div className="bg-[#FFFFFC] border border-dashed border-gray-300 rounded-xl p-8 text-center">
            <p className="text-sm sm:text-base font-semibold text-[#263238]">
              Nenhum aluno selecionado
            </p>
            <p className="text-xs sm:text-sm text-gray-500 mt-1">
              Informe a matrícula ou use a busca por turma acima para visualizar
              e justificar faltas.
            </p>
          </div>
        )}

        {/* Dados do Aluno */}
        {student && (
        <section className="bg-[#FFFFFC] border border-gray-200 shadow-sm rounded-xl p-4 sm:p-5">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-wide text-gray-500 font-bold">
                Aluno selecionado
              </p>
              <h2 className="text-lg sm:text-xl font-bold text-[#263238] mt-0.5">
                {student.name}
              </h2>
              <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
                Matrícula:{" "}
                <strong className="text-[#263238]">
                  {student.enrollment || student.registration || registration}
                </strong>
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-6">
              <div>
                <p className="text-xs uppercase text-gray-500 font-bold">
                  Série
                </p>
                <p className="font-semibold text-[#263238]">
                  {student.gradeClass}
                </p>
              </div>

              <div>
                <p className="text-xs uppercase text-gray-500 font-bold">
                  Turma
                </p>
                <p className="font-semibold text-[#263238]">
                  {student.nameClass}
                </p>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Período da Consulta */}
      {student && (
        <form
          onSubmit={findFouls}
          className="bg-[#FFFFFC] border border-gray-200 shadow-sm rounded-xl p-4 sm:p-5 space-y-3"
        >
          <h2 className="font-bold text-base sm:text-lg text-[#263238]">
            Período da consulta
          </h2>

          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 flex-1 max-w-lg">
              <div className="flex flex-col gap-1">
                <label
                  htmlFor="student-start-date"
                  className="text-xs sm:text-sm font-semibold text-[#263238]"
                >
                  Data inicial
                </label>
                <input
                  id="student-start-date"
                  type="date"
                  value={filter.startDate}
                  max={filter.endDate || undefined}
                  onChange={(e) =>
                    handleFilterChange("startDate", e.target.value)
                  }
                  className="h-10 border border-gray-300 bg-white rounded-lg px-2.5 py-0 text-sm leading-none text-[#263238] outline-none focus:border-[#155DDD] focus:ring-2 focus:ring-[#155DDD]/25"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label
                  htmlFor="student-end-date"
                  className="text-xs sm:text-sm font-semibold text-[#263238]"
                >
                  Data final
                </label>
                <input
                  id="student-end-date"
                  type="date"
                  value={filter.endDate}
                  min={filter.startDate || undefined}
                  onChange={(e) => handleFilterChange("endDate", e.target.value)}
                  className="h-10 border border-gray-300 bg-white rounded-lg px-2.5 py-0 text-sm leading-none text-[#263238] outline-none focus:border-[#155DDD] focus:ring-2 focus:ring-[#155DDD]/25"
                />
              </div>
            </div>

            <Button
              type="submit"
              variant="primary"
              disabled={loadingFouls}
              className="h-10 px-6 text-sm font-bold gap-2"
            >
              {loadingFouls ? (
                <>
                  <span
                    aria-hidden="true"
                    className="inline-block w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin"
                  />
                  <span>Consultando...</span>
                </>
              ) : (
                "Consultar"
              )}
            </Button>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-gray-100">
            <span className="text-xs font-medium text-gray-500">
              Atalhos de período:
            </span>
            <button
              type="button"
              onClick={() => applyPreset("month")}
              className="px-2.5 py-1 rounded-md text-xs font-semibold bg-gray-100 hover:bg-blue-50 hover:text-[#155DDD] text-gray-700 transition cursor-pointer"
            >
              Este mês
            </button>
            <button
              type="button"
              onClick={() => applyPreset("7days")}
              className="px-2.5 py-1 rounded-md text-xs font-semibold bg-gray-100 hover:bg-blue-50 hover:text-[#155DDD] text-gray-700 transition cursor-pointer"
            >
              Últimos 7 dias
            </button>
            <button
              type="button"
              onClick={() => applyPreset("30days")}
              className="px-2.5 py-1 rounded-md text-xs font-semibold bg-gray-100 hover:bg-blue-50 hover:text-[#155DDD] text-gray-700 transition cursor-pointer"
            >
              Últimos 30 dias
            </button>
          </div>
        </form>
      )}

      {/* Resultados */}
      {student && hasSearched && (
        <section className="border border-gray-200 shadow-sm rounded-xl overflow-hidden bg-[#FFFFFC]">
          <div className="p-4 sm:p-5 border-b border-gray-200 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-[#263238]">
                Faltas encontradas
              </h2>
              {appliedPeriod && (
                <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
                  Período: {formatDate(appliedPeriod.startDate)} até{" "}
                  {formatDate(appliedPeriod.endDate)}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm">
              <span className="px-2.5 py-1 rounded-full bg-red-50 border border-red-200 font-semibold text-red-700">
                Total: {foulsSummary.total}
              </span>
              <span className="px-2.5 py-1 rounded-full bg-blue-50 border border-blue-200 font-semibold text-[#155DDD]">
                Justificadas: {foulsSummary.justified}
              </span>
              <span className="px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200 font-semibold text-amber-800">
                Sem justificativa: {foulsSummary.pending}
              </span>
            </div>
          </div>

          {periodDirty && (
            <div className="px-4 py-2 bg-amber-50 border-b border-amber-200 text-xs sm:text-sm text-amber-800 font-medium">
              Período alterado. Clique em <strong>Consultar</strong> para
              atualizar os resultados abaixo.
            </div>
          )}

          {loadingFouls ? (
            <div className="p-6 space-y-3 animate-pulse">
              {Array.from({ length: 4 }).map((_, idx) => (
                <div key={idx} className="h-10 bg-gray-100 rounded-lg" />
              ))}
            </div>
          ) : fouls.length === 0 ? (
            <div className="p-10 text-center">
              <p className="font-semibold text-[#263238]">
                Nenhuma falta encontrada.
              </p>
              <p className="text-sm text-gray-500 mt-1">
                O aluno não possui faltas registradas no período informado.
              </p>
            </div>
          ) : (
            <>
              {/* Mobile */}
              <div className="p-4 block md:hidden space-y-3">
                {fouls.map((foul, index) => {
                  const foulJustification =
                    foul.justification || foul.excusedAbsence;

                  return (
                    <div
                      key={`${foul.id || foul.date}-${index}`}
                      className="border border-gray-200 rounded-xl p-4 shadow-sm flex flex-col gap-2.5 bg-white"
                    >
                      <div className="flex justify-between items-center border-b border-gray-100 pb-2">
                        <span className="text-sm font-bold text-[#263238]">
                          {formatDate(foul.date)}
                        </span>
                        <span
                          className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                            foulJustification
                              ? "bg-blue-100 text-[#155DDD]"
                              : "bg-red-100 text-red-700"
                          }`}
                        >
                          {foulJustification ? "Falta justificada" : "Falta"}
                        </span>
                      </div>

                      <div className="text-xs sm:text-sm">
                        <span className="text-gray-500 block mb-0.5">
                          Justificativa:
                        </span>
                        {foulJustification ? (
                          <span className="text-[#263238] break-words">
                            {foulJustification}
                          </span>
                        ) : (
                          <span className="text-gray-400 italic">
                            Sem justificativa
                          </span>
                        )}
                      </div>

                      <Button
                        type="button"
                        variant={foulJustification ? "secondary" : "primary"}
                        onClick={() => setSelectedFoul(foul)}
                        className="w-full py-2 text-xs sm:text-sm font-bold mt-1"
                      >
                        {foulJustification
                          ? "Editar justificativa"
                          : "Justificar falta"}
                      </Button>
                    </div>
                  );
                })}
              </div>

              {/* Desktop */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr className="bg-gray-50 text-left text-xs uppercase text-gray-600 border-b border-gray-200">
                      <th className="px-5 py-3.5 font-bold">Data</th>
                      <th className="px-5 py-3.5 font-bold">Situação</th>
                      <th className="px-5 py-3.5 font-bold">Justificativa</th>
                      <th className="px-5 py-3.5 text-center font-bold">Ação</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {fouls.map((foul, index) => {
                      const foulJustification =
                        foul.justification || foul.excusedAbsence;

                      return (
                        <tr
                          key={`${foul.id || foul.date}-${index}`}
                          className="hover:bg-gray-50/70 transition"
                        >
                          <td className="px-5 py-3.5 font-semibold text-[#263238] whitespace-nowrap">
                            {formatDate(foul.date)}
                          </td>
                          <td className="px-5 py-3.5 whitespace-nowrap">
                            <span
                              className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                                foulJustification
                                  ? "bg-blue-100 text-[#155DDD]"
                                  : "bg-red-100 text-red-700"
                              }`}
                            >
                              {foulJustification ? "Falta justificada" : "Falta"}
                            </span>
                          </td>
                          <td className="px-5 py-3.5 max-w-md break-words">
                            {foulJustification ? (
                              <p className="text-[#263238]">
                                {foulJustification}
                              </p>
                            ) : (
                              <p className="text-gray-400 italic">
                                Sem justificativa
                              </p>
                            )}
                          </td>
                          <td className="px-5 py-3.5 text-center">
                            <Button
                              type="button"
                              variant={
                                foulJustification ? "secondary" : "primary"
                              }
                              onClick={() => setSelectedFoul(foul)}
                              className="px-4 py-1.5 text-xs font-bold"
                            >
                              {foulJustification ? "Editar" : "Justificar"}
                            </Button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </section>
      )}
      </div>

      <JustificationModal
        open={Boolean(selectedFoul)}
        onClose={() => {
          if (!saving) setSelectedFoul(null);
        }}
        onSave={saveJustification}
        studentName={student?.name || ""}
        dateLabel={selectedFoul ? formatDate(selectedFoul.date) : ""}
        initialValue={
          selectedFoul?.justification || selectedFoul?.excusedAbsence || ""
        }
        saving={saving}
        confirmLabel="Salvar"
      />
    </div>
  );
}

export default Students;
