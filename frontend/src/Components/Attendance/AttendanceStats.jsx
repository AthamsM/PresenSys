export function AttendanceStats({
  totalStudents,
  totalPresent,
  totalAbsent,
  calculateAttendance,
  loading = false,
}) {
  const stats = [
    {
      title: "Alunos",
      value: totalStudents,
      icon: "/icons/class-blue.svg",
      valueClass: "text-[#263238]",
    },
    {
      title: "Presentes",
      value: totalPresent,
      icon: "/icons/circle-check-blue.svg",
      valueClass: "text-[#2E7D32]",
    },
    {
      title: "Ausentes",
      value: totalAbsent,
      icon: "/icons/user-blue.svg",
      valueClass: totalAbsent > 0 ? "text-[#C10007]" : "text-[#263238]",
    },
    {
      title: "Frequência",
      value: `${calculateAttendance}%`,
      icon: "/icons/square-poll-blue.svg",
      valueClass: "text-[#155DDD]",
    },
  ];

  return (
    <div className="shrink-0 grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
      {stats.map((stat) => (
        <div
          key={stat.title}
          className="px-3.5 py-3 flex items-center gap-3 bg-[#FFFFFC] rounded-xl border border-gray-200 shadow-sm"
        >
          <div className="hidden sm:flex shrink-0 w-10 h-10 rounded-lg bg-blue-50 items-center justify-center">
            <img
              src={stat.icon}
              alt=""
              aria-hidden="true"
              className="w-6 h-6"
            />
          </div>

          <div className="min-w-0">
            <p className="text-xs text-gray-500 font-medium">{stat.title}</p>
            {loading ? (
              <div className="h-6 w-12 bg-gray-200 rounded animate-pulse mt-1" />
            ) : (
              <p className={`text-lg sm:text-xl font-bold ${stat.valueClass}`}>
                {stat.value}
              </p>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
