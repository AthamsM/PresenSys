import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import { Bar, Doughnut, Line, Pie } from "react-chartjs-2";
import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Filler,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Title,
  Tooltip,
} from "chart.js";
import Card from "../../Components/Card";
import Button from "../../Components/Button";
import API from "../../Controller/Api";

ChartJS.register(
  ArcElement,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const LABELS_MONTH_SHORT = [
  "jan",
  "fev",
  "mar",
  "abr",
  "maio",
  "jun",
  "jul",
  "ago",
  "set",
  "out",
  "nov",
  "dez",
];

const LABELS_MONTH_FULL = [
  "Janeiro",
  "Fevereiro",
  "Março",
  "Abril",
  "Maio",
  "Junho",
  "Julho",
  "Agosto",
  "Setembro",
  "Outubro",
  "Novembro",
  "Dezembro",
];

const CATEGORICAL_COLORS = [
  { bg: "rgba(21, 93, 221, 0.78)", border: "#155DDD" },
  { bg: "rgba(14, 165, 233, 0.78)", border: "#0284C7" },
  { bg: "rgba(99, 102, 241, 0.78)", border: "#4F46E5" },
  { bg: "rgba(245, 158, 11, 0.78)", border: "#D97706" },
  { bg: "rgba(239, 68, 68, 0.78)", border: "#DC2626" },
  { bg: "rgba(16, 185, 129, 0.78)", border: "#059669" },
  { bg: "rgba(168, 85, 247, 0.78)", border: "#9333EA" },
  { bg: "rgba(236, 72, 153, 0.78)", border: "#DB2777" },
];

function getPreviousBusinessDays() {
  const today = new Date();
  const currentYear = today.getFullYear();
  const currentMonth = today.getMonth();
  const currentDay = today.getDate();

  let businessDays = 0;
  for (let day = 1; day <= currentDay; day++) {
    const dayWeek = new Date(currentYear, currentMonth, day).getDay();
    if (dayWeek !== 0 && dayWeek !== 6) {
      businessDays++;
    }
  }
  return businessDays;
}

function truncateLabel(text, maxLength = 18) {
  if (!text) return "";
  return text.length > maxLength ? `${text.slice(0, maxLength - 1)}…` : text;
}

function ChartEmptyState({ message }) {
  return (
    <div className="h-full flex flex-col items-center justify-center text-center px-4 text-gray-500">
      <p className="text-sm font-medium">{message}</p>
    </div>
  );
}

function ChartSkeleton() {
  return (
    <div className="h-full w-full flex flex-col justify-end gap-3 p-4 animate-pulse">
      <div className="flex items-end gap-3 h-full">
        <div className="flex-1 bg-gray-200 rounded-t-md h-1/3" />
        <div className="flex-1 bg-gray-200 rounded-t-md h-2/3" />
        <div className="flex-1 bg-gray-200 rounded-t-md h-1/2" />
        <div className="flex-1 bg-gray-200 rounded-t-md h-5/6" />
        <div className="flex-1 bg-gray-200 rounded-t-md h-2/5" />
      </div>
      <div className="h-3 bg-gray-200 rounded w-2/3 mx-auto" />
    </div>
  );
}

export default function Dashboard() {
  const navigate = useNavigate();

  const today = useMemo(() => new Date(), []);
  const year = today.getFullYear();
  const monthIndex = today.getMonth();
  const currentMonthName = LABELS_MONTH_FULL[monthIndex];

  const [classes, setClasses] = useState([]);
  const [totalStudents, setTotalStudents] = useState(0);
  const [totalFouls, setTotalFouls] = useState(0);

  const [studentsMostFouls, setStudentsMostFouls] = useState([]);
  const [foulsPerMonth, setFoulsPerMonth] = useState([]);
  const [classesMostFouls, setClassesMostFouls] = useState([]);
  const [presFouls, setPresFouls] = useState(null);

  const [loadingSummary, setLoadingSummary] = useState(true);
  const [loadingCharts, setLoadingCharts] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [reloadTick, setReloadTick] = useState(0);

  const loadDashboard = () => {
    setHasError(false);
    setLoadingSummary(true);
    setLoadingCharts(true);
    setReloadTick((prev) => prev + 1);
  };

  useEffect(() => {
    let active = true;

    async function fetchDashboard() {
      const month = String(today.getMonth() + 1).padStart(2, "0");
      const endDay = String(today.getDate()).padStart(2, "0");

      const summaryPromise = Promise.allSettled([
        API.get("/class"),
        API.get(
          `/reports/foul-all?startDate=${year}-${month}-01&endDate=${year}-${month}-${endDay}`
        ),
      ]).then(([classRes, foulRes]) => {
        if (!active) return false;
        let failed = false;

        if (classRes.status === "fulfilled") {
          const classList = classRes.value.data || [];
          setClasses(classList);
          const studentsSum = classList.reduce(
            (acc, item) => acc + (item._count?.students || 0),
            0
          );
          setTotalStudents(studentsSum);
        } else {
          failed = true;
        }

        if (foulRes.status === "fulfilled") {
          const reportData = foulRes.value.data?.data || [];
          const foulsSum = reportData.reduce(
            (acc, item) => acc + (item.foul || 0),
            0
          );
          setTotalFouls(foulsSum);
        } else {
          failed = true;
        }

        setLoadingSummary(false);
        return failed;
      });

      const chartsPromise = Promise.allSettled([
        API.get(`/charts/students-most-fouls/${year}`),
        API.get(`/charts/fouls-per-month/${year}`),
        API.get(`/charts/classes-fouls/${year}`),
        API.get(`/charts/presences-fouls/${year}`),
      ]).then(([studentsRes, monthRes, classesRes, presRes]) => {
        if (!active) return false;
        let failed = false;

        if (studentsRes.status === "fulfilled") {
          setStudentsMostFouls(studentsRes.value.data || []);
        } else {
          failed = true;
        }

        if (monthRes.status === "fulfilled") {
          setFoulsPerMonth(monthRes.value.data || []);
        } else {
          failed = true;
        }

        if (classesRes.status === "fulfilled") {
          setClassesMostFouls(classesRes.value.data || []);
        } else {
          failed = true;
        }

        if (presRes.status === "fulfilled") {
          setPresFouls(presRes.value.data?.[0] || null);
        } else {
          failed = true;
        }

        setLoadingCharts(false);
        return failed;
      });

      const [summaryFailed, chartsFailed] = await Promise.all([
        summaryPromise,
        chartsPromise,
      ]);

      if (active && (summaryFailed || chartsFailed)) {
        setHasError(true);
        toast.error("Alguns indicadores não puderam ser carregados.", {
          id: "dashboardError",
        });
      }
    }

    fetchDashboard();
    return () => {
      active = false;
    };
  }, [reloadTick, today, year]);

  const averageAttendanceLabel = useMemo(() => {
    const businessDays = getPreviousBusinessDays();
    const expectedPresences = totalStudents * businessDays;

    if (expectedPresences <= 0) {
      return "—";
    }
    if (totalFouls === 0) {
      return "100%";
    }

    const rate = Math.max(
      0,
      Math.min(100, 100 - (totalFouls / expectedPresences) * 100)
    );
    return `${rate.toFixed(1)}%`;
  }, [totalFouls, totalStudents]);

  const cards = [
    {
      title: "Turmas",
      value: classes.length,
      subtitle: "Abrir lista de turmas",
      image: "/icons/class-blue.svg",
      onClick: () => navigate("/classes"),
    },
    {
      title: "Alunos",
      value: totalStudents,
      subtitle: "Consultar justificativas",
      image: "/icons/user-blue.svg",
      onClick: () => navigate("/students"),
    },
    {
      title: `Faltas em ${currentMonthName}`,
      value: totalFouls,
      subtitle: "Ver relatórios detalhados",
      image: "/icons/calendar-blue.svg",
      onClick: () => navigate("/reports"),
    },
    {
      title: "Frequência média",
      value: averageAttendanceLabel,
      subtitle: "Estimativa nos dias úteis do mês",
      image: "/icons/trend-up-blue.svg",
      onClick: () => navigate("/reports"),
    },
  ];

  const totalPresencesYear = Number(presFouls?.presences || 0);
  const totalFoulsYear = Number(presFouls?.fouls || 0);
  const totalRecordsYear = totalPresencesYear + totalFoulsYear;
  const presencePercent =
    totalRecordsYear > 0
      ? ((totalPresencesYear / totalRecordsYear) * 100).toFixed(1)
      : "0.0";
  const foulPercent =
    totalRecordsYear > 0
      ? ((totalFoulsYear / totalRecordsYear) * 100).toFixed(1)
      : "0.0";

  return (
    <div className="h-full flex flex-col gap-5 overflow-y-auto xl:overflow-hidden pr-1 xl:pr-0 scrollbar-thumb-[#155DDD]/80 scrollbar-track-[#99A1AF]/10 scrollbar-thin">
      <div className="shrink-0 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#263238]">
            Painel
          </h1>
          <p className="text-xs sm:text-sm text-gray-500">
            Visão geral de {currentMonthName} e indicadores anuais de {year}
          </p>
        </div>

        {hasError && (
          <Button
            type="button"
            variant="secondary"
            onClick={loadDashboard}
            className="text-xs sm:text-sm px-3.5 py-2 self-start sm:self-auto"
          >
            Tentar novamente
          </Button>
        )}
      </div>

      <section aria-label={`Resumo de ${currentMonthName}`} className="shrink-0">
        <h2 className="text-xs sm:text-sm font-semibold uppercase tracking-wide text-gray-500 mb-2.5">
          Resumo de {currentMonthName}
        </h2>

        <div className="grid grid-cols-2 xl:grid-cols-4 gap-2.5 sm:gap-3">
          {cards.map((card) => (
            <Card
              key={card.title}
              image={card.image}
              title={card.title}
              value={card.value}
              subtitle={card.subtitle}
              loading={loadingSummary}
              onClick={card.onClick}
            />
          ))}
        </div>
      </section>

      <section
        aria-label={`Indicadores anuais de ${year}`}
        className="flex flex-col xl:flex-1 xl:min-h-0 pb-2 xl:pb-0"
      >
        <h2 className="text-xs sm:text-sm font-semibold uppercase tracking-wide text-gray-500 mb-2.5 shrink-0">
          Indicadores anuais — {year}
        </h2>

        <div className="xl:flex-1 xl:min-h-0 xl:overflow-y-auto xl:pr-1 pb-2 grid grid-cols-1 xl:grid-cols-2 gap-4 scrollbar-thumb-[#155DDD]/80 scrollbar-track-[#99A1AF]/10 scrollbar-thin">
          {/* Gráfico 1: Faltas por mês */}
          <article className="min-w-0 bg-[#FFFFFC] border border-gray-200 shadow-sm rounded-xl flex flex-col overflow-hidden">
            <h3 className="px-4 py-3 border-b border-gray-200 text-sm sm:text-base font-bold text-[#263238]">
              Faltas por mês ({year})
            </h3>
            <div className="relative w-full min-w-0 h-[17rem] sm:h-[19rem] 2xl:h-[22rem] p-3 sm:p-4">
              {loadingCharts ? (
                <ChartSkeleton />
              ) : foulsPerMonth.length === 0 ? (
                <ChartEmptyState
                  message={`Nenhuma falta registrada em ${year}.`}
                />
              ) : (
                <Line
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                      legend: { display: false },
                      tooltip: {
                        titleFont: { size: 14, weight: "bold" },
                        bodyFont: { size: 13 },
                        callbacks: {
                          title: (con) => {
                            const item = foulsPerMonth[con[0].dataIndex];
                            return item
                              ? LABELS_MONTH_FULL[item.mnt - 1]
                              : "";
                          },
                        },
                      },
                    },
                    scales: {
                      x: {
                        ticks: {
                          color: "#364153",
                          font: { size: 12, weight: "bold" },
                        },
                        grid: { color: "rgba(153, 161, 175, 0.25)" },
                      },
                      y: {
                        beginAtZero: true,
                        ticks: {
                          precision: 0,
                          color: "#364153",
                          font: { size: 12, weight: "bold" },
                        },
                        grid: { color: "rgba(153, 161, 175, 0.25)" },
                      },
                    },
                  }}
                  data={{
                    labels: foulsPerMonth.map(
                      (item) => LABELS_MONTH_SHORT[item.mnt - 1]
                    ),
                    datasets: [
                      {
                        fill: true,
                        label: "Faltas",
                        data: foulsPerMonth.map((item) => item.fouls),
                        backgroundColor: "rgba(21, 93, 221, 0.2)",
                        borderColor: "#155DDD",
                        borderWidth: 3,
                        tension: 0.25,
                        pointRadius: 4,
                        pointHoverRadius: 7,
                        pointBackgroundColor: "#023580",
                        pointBorderColor: "#023580",
                      },
                    ],
                  }}
                />
              )}
            </div>
          </article>

          {/* Gráfico 2: Alunos com mais faltas */}
          <article className="min-w-0 bg-[#FFFFFC] border border-gray-200 shadow-sm rounded-xl flex flex-col overflow-hidden">
            <h3 className="px-4 py-3 border-b border-gray-200 text-sm sm:text-base font-bold text-[#263238]">
              Alunos com mais faltas ({year})
            </h3>
            <div className="relative w-full min-w-0 h-[17rem] sm:h-[19rem] 2xl:h-[22rem] p-3 sm:p-4">
              {loadingCharts ? (
                <ChartSkeleton />
              ) : studentsMostFouls.length === 0 ? (
                <ChartEmptyState
                  message={`Sem registros de faltas por aluno em ${year}.`}
                />
              ) : (
                <Bar
                  options={{
                    indexAxis: "y",
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                      legend: { display: false },
                      tooltip: {
                        titleFont: { size: 14, weight: "bold" },
                        bodyFont: { size: 13 },
                        callbacks: {
                          title: (con) =>
                            studentsMostFouls[con[0].dataIndex]?.student
                              ?.name || "",
                        },
                      },
                    },
                    scales: {
                      x: {
                        beginAtZero: true,
                        ticks: {
                          precision: 0,
                          color: "#364153",
                          font: { size: 12, weight: "bold" },
                        },
                        grid: { color: "rgba(153, 161, 175, 0.25)" },
                      },
                      y: {
                        ticks: {
                          autoSkip: false,
                          color: "#263238",
                          font: { size: 12, weight: "bold" },
                        },
                        grid: { display: false },
                      },
                    },
                  }}
                  data={{
                    labels: studentsMostFouls.map((item) =>
                      truncateLabel(item.student?.name)
                    ),
                    datasets: [
                      {
                        label: "Faltas",
                        data: studentsMostFouls.map((item) => item.fouls),
                        backgroundColor: studentsMostFouls.map(
                          (_, idx) =>
                            CATEGORICAL_COLORS[idx % CATEGORICAL_COLORS.length]
                              .bg
                        ),
                        borderColor: studentsMostFouls.map(
                          (_, idx) =>
                            CATEGORICAL_COLORS[idx % CATEGORICAL_COLORS.length]
                              .border
                        ),
                        borderWidth: 1,
                        borderRadius: 6,
                        barPercentage: 0.78,
                        categoryPercentage: 0.82,
                      },
                    ],
                  }}
                />
              )}
            </div>
          </article>

          {/* Gráfico 3: Turmas com mais faltas */}
          <article className="min-w-0 bg-[#FFFFFC] border border-gray-200 shadow-sm rounded-xl flex flex-col overflow-hidden">
            <h3 className="px-4 py-3 border-b border-gray-200 text-sm sm:text-base font-bold text-[#263238]">
              Turmas com mais faltas ({year})
            </h3>
            <div className="relative w-full min-w-0 h-[19rem] sm:h-[20rem] 2xl:h-[22rem] p-3 sm:p-4">
              {loadingCharts ? (
                <ChartSkeleton />
              ) : classesMostFouls.length === 0 ? (
                <ChartEmptyState
                  message={`Sem registros de faltas por turma em ${year}.`}
                />
              ) : (
                <Pie
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                      legend: {
                        position: "bottom",
                        align: "center",
                        labels: {
                          font: { size: 12, weight: "bold" },
                          color: "#263238",
                          padding: 12,
                        },
                      },
                      tooltip: {
                        titleFont: { size: 14, weight: "bold" },
                        bodyFont: { size: 13 },
                        callbacks: {
                          title: (con) => {
                            const item = classesMostFouls[con[0].dataIndex];
                            return item
                              ? `${item.class.grade} ${item.class.name}`
                              : "";
                          },
                          label: (con) => ` ${con.raw} faltas`,
                        },
                      },
                    },
                  }}
                  data={{
                    labels: classesMostFouls.map(
                      (item) =>
                        `${item.class.grade} ${item.class.name} (${item.fouls})`
                    ),
                    datasets: [
                      {
                        label: "Faltas",
                        data: classesMostFouls.map((item) => item.fouls),
                        backgroundColor: classesMostFouls.map(
                          (_, idx) =>
                            CATEGORICAL_COLORS[idx % CATEGORICAL_COLORS.length]
                              .bg
                        ),
                        borderColor: classesMostFouls.map(
                          (_, idx) =>
                            CATEGORICAL_COLORS[idx % CATEGORICAL_COLORS.length]
                              .border
                        ),
                        borderWidth: 2,
                      },
                    ],
                  }}
                />
              )}
            </div>
          </article>

          {/* Gráfico 4: Taxa de presenças e faltas */}
          <article className="min-w-0 bg-[#FFFFFC] border border-gray-200 shadow-sm rounded-xl flex flex-col overflow-hidden">
            <h3 className="px-4 py-3 border-b border-gray-200 text-sm sm:text-base font-bold text-[#263238]">
              Taxa de presenças e faltas ({year})
            </h3>
            <div className="relative w-full min-w-0 h-[18rem] sm:h-[19rem] 2xl:h-[22rem] p-3 sm:p-4">
              {loadingCharts ? (
                <ChartSkeleton />
              ) : totalRecordsYear === 0 ? (
                <ChartEmptyState
                  message={`Ainda não há registros de presença em ${year}.`}
                />
              ) : (
                <Doughnut
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                      legend: {
                        position: "bottom",
                        align: "center",
                        labels: {
                          font: { size: 13, weight: "bold" },
                          color: "#263238",
                          padding: 14,
                        },
                      },
                      tooltip: {
                        titleFont: { size: 14, weight: "bold" },
                        bodyFont: { size: 13 },
                        callbacks: {
                          label: (con) => ` ${con.raw}%`,
                        },
                      },
                    },
                  }}
                  data={{
                    labels: [
                      `Presenças (${presencePercent}%)`,
                      `Faltas (${foulPercent}%)`,
                    ],
                    datasets: [
                      {
                        data: [Number(presencePercent), Number(foulPercent)],
                        backgroundColor: [
                          "rgba(52, 125, 57, 0.78)",
                          "rgba(220, 38, 38, 0.78)",
                        ],
                        borderColor: ["#347D39", "#DC2626"],
                        borderWidth: 2,
                      },
                    ],
                  }}
                />
              )}
            </div>
          </article>
        </div>
      </section>
    </div>
  );
}
