import { useEffect, useMemo, useState } from "react";
import { toast } from "react-hot-toast";
import API from "../../Controller/Api";
import Button from "../../Components/Button";
import Input from "../../Components/Input";
import Modal from "../../Components/Modal";
import { formatDate } from "../../Utils/formatDate";
import { reportsCSV } from "../../Utils/reportsCSV";
import { reportsPDF } from "../../Utils/reportsPDF";

function toISODate(date) {
  return (
    `${date.getFullYear()}-` +
    `${String(date.getMonth() + 1).padStart(2, "0")}-` +
    `${String(date.getDate()).padStart(2, "0")}`
  );
}

function getDefaultPeriod() {
  const today = new Date();
  const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
  return {
    startDate: toISODate(firstDay),
    endDate: toISODate(today),
  };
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

function Report() {
  const defaultPeriod = useMemo(() => getDefaultPeriod(), []);

  const [filter, setFilter] = useState({
    grade: "",
    class: "",
    startDate: defaultPeriod.startDate,
    endDate: defaultPeriod.endDate,
  });

  const [datas, setDatas] = useState([]);
  const [studentsFouls, setStudentsFouls] = useState([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [openModal, setOpenModal] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);

  const [tableSearch, setTableSearch] = useState("");
  const [sortBy, setSortBy] = useState("fouls_desc");
  const [onlyWithFouls, setOnlyWithFouls] = useState(false);

  const [className, setClassName] = useState([]);
  const [classGrade, setClassGrade] = useState([]);

  useEffect(() => {
    async function findClass() {
      try {
        const { data } = await API.get("/class");
        const names = [...new Set((data || []).map((item) => item.name))];
        const grades = [...new Set((data || []).map((item) => item.grade))];
        setClassName(names);
        setClassGrade(grades);
      } catch {
        toast.error("Não foi possível carregar as opções de séries e turmas.", {
          id: "reportClassesError",
        });
      }
    }

    findClass();
  }, []);

  async function findReports(event) {
    event?.preventDefault();

    if (!filter.startDate || !filter.endDate) {
      toast.error("Preencha a data inicial e a data final.", {
        id: "filterError",
      });
      return;
    }

    if (filter.startDate > filter.endDate) {
      toast.error("A data inicial não pode ser maior que a data final.", {
        id: "filterError",
      });
      return;
    }

    let rota = "/reports/foul-all";
    if (filter.grade && filter.class) {
      rota = "/reports/foul-grade-class";
    } else if (filter.grade) {
      rota = "/reports/foul-grade";
    } else if (filter.class) {
      rota = "/reports/foul-class";
    }

    setLoading(true);
    setHasSearched(true);

    try {
      const { data } = await API.get(rota, {
        params: {
          grade: filter.grade,
          className: filter.class,
          startDate: filter.startDate,
          endDate: filter.endDate,
        },
      });

      setDatas(data.data || []);
      setStudentsFouls(data.foulsStudent || []);
    } catch {
      setDatas([]);
      setStudentsFouls([]);
      toast.error("Não foi possível gerar o relatório. Tente novamente.", {
        id: "reportFetchError",
      });
    } finally {
      setLoading(false);
    }
  }

  function applyPreset(preset) {
    const period = getPresetPeriod(preset);
    setFilter((prev) => ({
      ...prev,
      startDate: period.startDate,
      endDate: period.endDate,
    }));
  }

  function openStudentDetails(id) {
    const found = studentsFouls.find((item) => item.id === id);
    if (!found) {
      toast.error("Detalhes de faltas indisponíveis para este aluno.");
      return;
    }
    setSelectedStudent(found);
    setOpenModal(true);
  }

  const displayedDatas = useMemo(() => {
    const term = tableSearch.trim().toLowerCase();
    const filtered = datas.filter((item) => {
      if (onlyWithFouls && Number(item.foul || 0) <= 0) {
        return false;
      }
      if (!term) return true;
      return (
        item.name?.toLowerCase().includes(term) ||
        item.grade?.toLowerCase().includes(term) ||
        item.class?.toLowerCase().includes(term)
      );
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === "fouls_desc") {
        return (b.foul || 0) - (a.foul || 0);
      }
      if (sortBy === "fouls_asc") {
        return (a.foul || 0) - (b.foul || 0);
      }
      return (a.name || "").localeCompare(b.name || "", "pt-BR");
    });
  }, [datas, onlyWithFouls, sortBy, tableSearch]);

  function generateReportsCSV() {
    if (displayedDatas.length === 0) return;
    reportsCSV(
      displayedDatas,
      `relatorio_${filter.startDate}_${filter.endDate}.csv`
    );
    toast.success("Relatório CSV exportado com sucesso!", {
      id: "csvExported",
    });
  }

  function generateReportsPDF() {
    if (displayedDatas.length === 0) return;
    reportsPDF(
      displayedDatas,
      {
        startDate: filter.startDate,
        endDate: filter.endDate,
        grade: filter.grade,
        className: filter.class,
      },
      `relatorio_${filter.startDate}_${filter.endDate}.pdf`
    );
    toast.success("Relatório PDF exportado com sucesso!", {
      id: "pdfExported",
    });
  }

  const summary = useMemo(() => {
    return displayedDatas.reduce(
      (acc, item) => ({
        students: acc.students + 1,
        fouls: acc.fouls + Number(item.foul || 0),
        excused: acc.excused + Number(item.excusedAbsence || 0),
      }),
      { students: 0, fouls: 0, excused: 0 }
    );
  }, [displayedDatas]);

  return (
    <div className="h-full flex flex-col gap-4 overflow-y-auto lg:overflow-hidden pr-1 lg:pr-0 pb-2 lg:pb-0 scrollbar-thumb-[#155DDD]/80 scrollbar-track-[#99A1AF]/10 scrollbar-thin">
      <div className="shrink-0 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#263238]">
            Relatórios
          </h1>
          <p className="text-xs sm:text-sm text-gray-500">
            Acompanhe faltas por período, série e turma e exporte em CSV.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <Button
            type="button"
            variant="secondary"
            disabled={displayedDatas.length === 0}
            onClick={generateReportsPDF}
            title={
              displayedDatas.length === 0
                ? "Faça uma consulta com resultados para exportar o PDF"
                : "Exportar lista atual em formato PDF"
            }
            className="px-4 py-2 text-xs sm:text-sm font-bold border-[#155DDD]/40 text-[#155DDD] hover:bg-blue-50"
          >
            Exportar PDF
          </Button>

          <Button
            type="button"
            variant="primary"
            disabled={displayedDatas.length === 0}
            onClick={generateReportsCSV}
            title={
              displayedDatas.length === 0
                ? "Faça uma consulta com resultados para exportar o CSV"
                : "Exportar tabela atual em formato CSV"
            }
            className="px-4 py-2 text-xs sm:text-sm font-bold"
          >
            Exportar CSV
          </Button>
        </div>
      </div>

      <form
        onSubmit={findReports}
        className="shrink-0 bg-[#FFFFFC] border border-gray-200 shadow-sm rounded-xl p-3.5 sm:p-4 space-y-3"
      >
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 items-end">
          <div className="flex flex-col gap-1">
            <label
              htmlFor="report-grade"
              className="text-xs sm:text-sm font-semibold text-[#263238]"
            >
              Série / Ano
            </label>
            <select
              id="report-grade"
              value={filter.grade}
              onChange={(e) => setFilter({ ...filter, grade: e.target.value })}
              className="h-10 border border-gray-300 bg-white rounded-lg px-2.5 py-0 text-sm leading-none text-[#263238] outline-none focus:border-[#155DDD] focus:ring-2 focus:ring-[#155DDD]/25"
            >
              <option value="">Todas</option>
              {classGrade.map((gradeClass) => (
                <option key={gradeClass} value={gradeClass}>
                  {gradeClass}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <label
              htmlFor="report-class"
              className="text-xs sm:text-sm font-semibold text-[#263238]"
            >
              Turma
            </label>
            <select
              id="report-class"
              value={filter.class}
              onChange={(e) => setFilter({ ...filter, class: e.target.value })}
              className="h-10 border border-gray-300 bg-white rounded-lg px-2.5 py-0 text-sm leading-none text-[#263238] outline-none focus:border-[#155DDD] focus:ring-2 focus:ring-[#155DDD]/25"
            >
              <option value="">Todas</option>
              {className.map((nameClass) => (
                <option key={nameClass} value={nameClass}>
                  {nameClass}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <label
              htmlFor="report-start"
              className="text-xs sm:text-sm font-semibold text-[#263238]"
            >
              Data inicial
            </label>
            <input
              id="report-start"
              type="date"
              value={filter.startDate}
              max={filter.endDate || undefined}
              onChange={(e) =>
                setFilter({ ...filter, startDate: e.target.value })
              }
              className="h-10 border border-gray-300 bg-white rounded-lg px-2.5 py-0 text-sm leading-none text-[#263238] outline-none focus:border-[#155DDD] focus:ring-2 focus:ring-[#155DDD]/25"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label
              htmlFor="report-end"
              className="text-xs sm:text-sm font-semibold text-[#263238]"
            >
              Data final
            </label>
            <input
              id="report-end"
              type="date"
              value={filter.endDate}
              min={filter.startDate || undefined}
              onChange={(e) =>
                setFilter({ ...filter, endDate: e.target.value })
              }
              className="h-10 border border-gray-300 bg-white rounded-lg px-2.5 py-0 text-sm leading-none text-[#263238] outline-none focus:border-[#155DDD] focus:ring-2 focus:ring-[#155DDD]/25"
            />
          </div>

          <div className="col-span-2 lg:col-span-1 flex items-end">
            <Button
              type="submit"
              variant="primary"
              disabled={loading}
              className="w-full h-10 text-sm font-bold gap-2"
            >
              {loading ? (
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
          </div>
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

      <div className="lg:flex-1 lg:min-h-0 flex flex-col bg-[#FFFFFC] border border-gray-200 shadow-sm rounded-xl lg:overflow-hidden">
        {!hasSearched ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
            <p className="text-base font-semibold text-[#263238]">
              Pronto para consultar
            </p>
            <p className="text-sm text-gray-500 mt-1 max-w-md">
              Ajuste o período ou selecione uma série/turma acima e clique em{" "}
              <strong>Buscar</strong> para visualizar o relatório de faltas.
            </p>
          </div>
        ) : loading ? (
          <div className="p-6 space-y-3 animate-pulse">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="h-10 w-full bg-gray-100 rounded-lg"
              />
            ))}
          </div>
        ) : datas.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
            <p className="text-base font-semibold text-[#263238]">
              Nenhum registro encontrado
            </p>
            <p className="text-sm text-gray-500 mt-1">
              Não houve resultados para os filtros e período selecionados.
            </p>
          </div>
        ) : (
          <>
            <div className="shrink-0 p-3.5 border-b border-gray-200 bg-gray-50/70 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm">
                <span className="px-2.5 py-1 rounded-full bg-white border border-gray-200 font-semibold text-[#263238]">
                  {summary.students}{" "}
                  {summary.students === 1 ? "aluno" : "alunos"}
                </span>
                <span className="px-2.5 py-1 rounded-full bg-red-50 border border-red-200 font-semibold text-red-700">
                  {summary.fouls} faltas no total
                </span>
                <span className="px-2.5 py-1 rounded-full bg-blue-50 border border-blue-200 font-semibold text-[#155DDD]">
                  {summary.excused} justificadas
                </span>
              </div>

              <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2">
                <label
                  className={`h-9 px-3 rounded-lg border text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer select-none transition ${
                    onlyWithFouls
                      ? "bg-blue-50 border-[#155DDD] text-[#155DDD]"
                      : "bg-white border-gray-300 text-[#263238] hover:bg-gray-50"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={onlyWithFouls}
                    onChange={(e) => setOnlyWithFouls(e.target.checked)}
                    className="accent-[#155DDD] w-4 h-4 cursor-pointer"
                  />
                  <span>Apenas com faltas</span>
                </label>

                <Input
                  type="text"
                  value={tableSearch}
                  aria-label="Filtrar aluno nos resultados"
                  placeholder="Filtrar aluno na tabela..."
                  onChange={(e) => setTableSearch(e.target.value)}
                  containerClassName="sm:w-56"
                  className="h-9 text-xs sm:text-sm bg-white"
                  leftIcon={
                    <img
                      src="/icons/loupe-gray.svg"
                      alt=""
                      aria-hidden="true"
                      className="w-4 h-4"
                    />
                  }
                  rightIcon={
                    tableSearch ? (
                      <button
                        type="button"
                        onClick={() => setTableSearch("")}
                        aria-label="Limpar filtro da tabela"
                        className="w-6 h-6 text-gray-400 hover:text-gray-700 cursor-pointer"
                      >
                        &times;
                      </button>
                    ) : null
                  }
                />

                <select
                  aria-label="Ordenar resultados"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="h-9 border border-gray-300 bg-white rounded-lg px-2.5 py-0 text-xs sm:text-sm leading-none text-[#263238] outline-none focus:border-[#155DDD]"
                >
                  <option value="fouls_desc">Mais faltas primeiro</option>
                  <option value="fouls_asc">Menos faltas primeiro</option>
                  <option value="name_asc">Nome (A–Z)</option>
                </select>
              </div>
            </div>

            <div className="lg:flex-1 lg:min-h-0 lg:overflow-y-auto px-3 pb-3 scrollbar-thumb-[#155DDD]/80 scrollbar-track-[#99A1AF]/10 scrollbar-thin">
              {displayedDatas.length === 0 ? (
                <div className="p-8 text-center space-y-2.5">
                  <p className="text-sm text-gray-500">
                    {tableSearch.trim()
                      ? `Nenhum aluno encontrado para "${tableSearch}"${onlyWithFouls ? " com faltas no período" : ""}.`
                      : "Nenhum aluno possui faltas no período selecionado."}
                  </p>
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => {
                      setOnlyWithFouls(false);
                      setTableSearch("");
                    }}
                    className="px-4 py-1.5 text-xs sm:text-sm"
                  >
                    Mostrar todos os alunos
                  </Button>
                </div>
              ) : (
                <>
                  {/* Cards Mobile */}
                  <div className="py-3 block md:hidden space-y-3">
                    {displayedDatas.map((item) => (
                      <div
                        key={item.id}
                        className="border border-gray-200 rounded-xl p-4 shadow-sm bg-white flex flex-col gap-2"
                      >
                        <div className="flex justify-between items-start gap-2 border-b border-gray-100 pb-2">
                          <div>
                            <p className="text-sm font-bold text-[#263238]">
                              {item.name}
                            </p>
                            <p className="text-xs text-gray-500">
                              {item.grade} • Turma {item.class}
                            </p>
                          </div>
                          <span
                            className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-bold ${
                              item.foul > 0
                                ? "bg-red-100 text-red-700"
                                : "bg-green-100 text-green-700"
                            }`}
                          >
                            {item.foul} {item.foul === 1 ? "falta" : "faltas"}
                          </span>
                        </div>

                        <div className="flex justify-between items-center text-xs sm:text-sm">
                          <span className="text-gray-500">Justificadas:</span>
                          <span className="font-semibold text-[#155DDD]">
                            {item.excusedAbsence}
                          </span>
                        </div>

                        <Button
                          type="button"
                          variant="primary"
                          disabled={item.foul === 0}
                          onClick={() => openStudentDetails(item.id)}
                          title={
                            item.foul === 0
                              ? "Este aluno não possui faltas no período"
                              : "Ver datas e justificativas das faltas"
                          }
                          className="w-full py-2 text-xs sm:text-sm font-bold mt-1"
                        >
                          {item.foul === 0 ? "Sem faltas no período" : "Ver detalhes"}
                        </Button>
                      </div>
                    ))}
                  </div>

                  {/* Tabela Desktop */}
                  <table className="hidden md:table w-full text-sm border-collapse">
                    <thead className="sticky top-0 z-10 bg-gray-50 text-xs uppercase text-gray-600 border-b border-gray-200">
                      <tr>
                        <th className="py-3.5 px-4 text-left font-bold" scope="col">
                          Aluno
                        </th>
                        <th className="py-3.5 px-3 text-center font-bold" scope="col">
                          Série
                        </th>
                        <th className="py-3.5 px-3 text-center font-bold" scope="col">
                          Turma
                        </th>
                        <th className="py-3.5 px-3 text-center font-bold" scope="col">
                          Faltas
                        </th>
                        <th className="py-3.5 px-3 text-center font-bold" scope="col">
                          Justificadas
                        </th>
                        <th className="py-3.5 px-4 text-center font-bold" scope="col">
                          Detalhes
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {displayedDatas.map((item) => (
                        <tr
                          key={item.id}
                          className="hover:bg-gray-50/80 transition"
                        >
                          <td className="py-3.5 px-4 text-left font-medium text-[#263238]">
                            {item.name}
                          </td>
                          <td className="py-3.5 px-3 text-center text-gray-600">
                            {item.grade}
                          </td>
                          <td className="py-3.5 px-3 text-center text-gray-600">
                            {item.class}
                          </td>
                          <td className="py-3.5 px-3 text-center">
                            <span
                              className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-bold ${
                                item.foul > 0
                                  ? "bg-red-100 text-red-700"
                                  : "bg-green-100 text-green-700"
                              }`}
                            >
                              {item.foul}
                            </span>
                          </td>
                          <td className="py-3.5 px-3 text-center">
                            <span className="inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-[#155DDD]">
                              {item.excusedAbsence}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-center">
                            <Button
                              type="button"
                              variant="primary"
                              disabled={item.foul === 0}
                              onClick={() => openStudentDetails(item.id)}
                              title={
                                item.foul === 0
                                  ? "Este aluno não possui faltas no período"
                                  : "Ver datas e justificativas das faltas"
                              }
                              className="px-3.5 py-1.5 text-xs font-bold"
                            >
                              Detalhes
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </>
              )}
            </div>
          </>
        )}
      </div>

      <Modal
        open={openModal}
        setOpen={setOpenModal}
        showCloseButton
        title="Relatório de Faltas"
        subtitle={`Período: ${formatDate(filter.startDate)} até ${formatDate(filter.endDate)}`}
        className="max-w-lg"
      >
        <div className="flex flex-col gap-4">
          <dl className="bg-white border border-gray-200 rounded-lg p-3.5 grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs sm:text-sm">
            <div>
              <dt className="text-gray-500">Aluno</dt>
              <dd className="font-semibold text-[#263238]">
                {selectedStudent?.name}
              </dd>
            </div>
            <div>
              <dt className="text-gray-500">Turma</dt>
              <dd className="font-semibold text-[#263238]">
                {selectedStudent?.grade} {selectedStudent?.class}
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-gray-500">Matrícula</dt>
              <dd className="font-semibold text-[#263238]">
                {selectedStudent?.registration}
              </dd>
            </div>
          </dl>

          <div>
            <h3 className="text-sm font-bold text-[#263238] mb-2">
              Dias faltados ({selectedStudent?.foul?.length || 0})
            </h3>

            <div className="max-h-[45vh] overflow-y-auto border border-gray-200 rounded-lg bg-white">
              <table className="w-full text-xs sm:text-sm border-collapse">
                <thead className="sticky top-0 bg-gray-50 border-b border-gray-200 text-gray-600">
                  <tr>
                    <th className="py-2.5 px-3 text-center font-bold w-12">
                      Nº
                    </th>
                    <th className="py-2.5 px-3 text-left font-bold">Data</th>
                    <th className="py-2.5 px-3 text-left font-bold">
                      Justificativa
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {selectedStudent?.foul?.map((foul, index) => (
                    <tr key={`${foul.date}-${index}`}>
                      <td className="py-2.5 px-3 text-center text-gray-500 font-medium">
                        {index + 1}
                      </td>
                      <td className="py-2.5 px-3 font-medium text-[#263238] whitespace-nowrap">
                        {formatDate(foul.date).split(",")[0]}
                      </td>
                      <td className="py-2.5 px-3 break-words">
                        {foul.justification ? (
                          <span className="text-[#263238]">
                            {foul.justification}
                          </span>
                        ) : (
                          <span className="text-gray-400 italic">
                            Não justificada
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="flex justify-end">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setOpenModal(false)}
              className="px-5 py-2 text-sm"
            >
              Fechar
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

export default Report;
