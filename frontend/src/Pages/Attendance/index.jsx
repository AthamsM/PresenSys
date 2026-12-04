import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "react-hot-toast";
import { AttendanceHeader } from "../../Components/Attendance/AttendanceHeader";
import { AttendanceStats } from "../../Components/Attendance/AttendanceStats";
import { AttendanceSearch } from "../../Components/Attendance/AttendanceSearch";
import { AttendanceActions } from "../../Components/Attendance/AttendanceActions";
import { StudentCard } from "../../Components/Attendance/StudentCard";
import API from "../../Controller/Api";
import Modal from "../../Components/Modal";
import Button from "../../Components/Button";
import JustificationModal from "../../Components/JustificationModal";
import { useUnsavedChanges } from "../../Context/useUnsavedChanges";

function getTodayDateString() {
  const today = new Date();
  return (
    `${today.getFullYear()}-` +
    `${String(today.getMonth() + 1).padStart(2, "0")}-` +
    `${String(today.getDate()).padStart(2, "0")}`
  );
}

export default function AttendancePage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const id = searchParams.get("id");

  const { hasUnsavedChanges, setHasUnsavedChanges } = useUnsavedChanges();

  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState("");
  const [nameClass, setNameClass] = useState("");
  const [alreadyTaken, setAlreadyTaken] = useState(false);

  const [loading, setLoading] = useState(Boolean(id));
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [reloadTick, setReloadTick] = useState(0);

  const [selectedStudent, setSelectedStudent] = useState(null);
  const [leaveModalOpen, setLeaveModalOpen] = useState(false);

  const handleRetryLoad = () => {
    setLoading(true);
    setLoadError(false);
    setReloadTick((prev) => prev + 1);
  };

  useEffect(() => {
    if (!id) {
      return () => {
        setHasUnsavedChanges(false);
      };
    }

    let active = true;

    async function fetchStudents() {
      try {
        const date = getTodayDateString();
        const [classRes, attendanceRes, checkRes] = await Promise.all([
          API.get(`/class/${id}`),
          API.get(`/attendances/class/${id}/${date}`),
          API.get(`/attendances/check/${id}/${date}`),
        ]);

        if (!active) return;

        const attendances = attendanceRes.data?.attendance || [];
        const mapped = (classRes.data?.students || []).map((student, index) => {
          const attendance = attendances.find(
            (item) => item.studentId === student.id
          );
          return {
            id: student.id,
            orderNumber: index + 1,
            name: student.name,
            enrollment: student.enrollment || "",
            present: attendance ? Boolean(attendance.present) : false,
            justification: attendance?.excusedAbsence || null,
          };
        });

        setStudents(mapped);
        setNameClass(`${classRes.data.grade} ${classRes.data.name}`);
        setAlreadyTaken(Boolean(checkRes.data?.alreadyTaken));
        setHasUnsavedChanges(false);
      } catch {
        if (!active) return;
        setLoadError(true);
        toast.error("Não foi possível carregar os alunos desta turma.", {
          id: "attendanceLoadError",
        });
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    fetchStudents();

    return () => {
      active = false;
      setHasUnsavedChanges(false);
    };
  }, [id, reloadTick, setHasUnsavedChanges]);

  useEffect(() => {
    if (!hasUnsavedChanges) return;

    const handleBeforeUnload = (event) => {
      event.preventDefault();
      event.returnValue = "";
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [hasUnsavedChanges]);

  async function saveAttendance() {
    if (!id || saving || students.length === 0) return;

    setSaving(true);

    try {
      const date = getTodayDateString();
      const checkResponse = await API.get(`/attendances/check/${id}/${date}`);

      const payload = {
        classId: id,
        date,
        attendance: students.map((student) => ({
          studentId: student.id,
          present: student.present,
          justification: student.present ? null : student.justification,
        })),
      };

      await API.post("/attendances/", payload);

      const wasTaken = Boolean(checkResponse.data?.alreadyTaken);
      setAlreadyTaken(true);
      setHasUnsavedChanges(false);

      toast.success(
        wasTaken
          ? "Frequência atualizada com sucesso!"
          : "Frequência salva com sucesso!",
        { id: "saveAttendance", duration: 2500 }
      );
    } catch {
      toast.error("Erro ao salvar a frequência. Tente novamente.", {
        id: "saveAttendanceError",
      });
    } finally {
      setSaving(false);
    }
  }

  function toggleAttendance(studentId) {
    setStudents((current) =>
      current.map((student) =>
        student.id === studentId
          ? {
              ...student,
              present: !student.present,
            }
          : student
      )
    );
    setHasUnsavedChanges(true);
  }

  function handleSaveJustification(finalJustification) {
    if (!selectedStudent) return;

    setStudents((current) =>
      current.map((student) =>
        student.id === selectedStudent.id
          ? { ...student, justification: finalJustification }
          : student
      )
    );
    setHasUnsavedChanges(true);
    setSelectedStudent(null);

    toast.success(
      finalJustification
        ? "Justificativa aplicada. Clique em Salvar chamada para confirmar."
        : "Justificativa removida. Clique em Salvar chamada para confirmar.",
      { id: "justificationLocal", duration: 2500 }
    );
  }

  const allPresent = useMemo(
    () => students.length > 0 && students.every((student) => student.present),
    [students]
  );

  function toggleMarkAll() {
    const nextPresent = !allPresent;
    setStudents((current) =>
      current.map((student) => ({
        ...student,
        present: nextPresent,
      }))
    );
    setHasUnsavedChanges(true);
  }

  function handleBack() {
    if (hasUnsavedChanges) {
      setLeaveModalOpen(true);
      return;
    }
    navigate("/classes");
  }

  function confirmLeave() {
    setLeaveModalOpen(false);
    setHasUnsavedChanges(false);
    navigate("/classes");
  }

  const filteredStudents = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return students;
    return students.filter(
      (student) =>
        student.name.toLowerCase().includes(term) ||
        student.enrollment.toLowerCase().includes(term)
    );
  }, [search, students]);

  const totalStudents = students.length;
  const totalPresent = students.filter((student) => student.present).length;
  const totalAbsent = totalStudents - totalPresent;
  const calculateAttendance =
    totalStudents === 0 ? 0 : Math.round((totalPresent / totalStudents) * 100);

  if (!id) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="max-w-md w-full bg-white border border-gray-200 rounded-xl p-8 text-center shadow-sm space-y-3">
          <h1 className="text-xl font-bold text-[#263238]">
            Nenhuma turma selecionada
          </h1>
          <p className="text-sm text-gray-500">
            Para realizar a chamada, selecione primeiro uma turma na tela de
            Turmas.
          </p>
          <Button
            type="button"
            variant="primary"
            onClick={() => navigate("/classes")}
            className="px-5 py-2.5 text-sm"
          >
            Ir para Turmas
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col gap-3 overflow-y-auto md:overflow-hidden pr-1 md:pr-0 scrollbar-thumb-[#155DDD]/80 scrollbar-track-[#99A1AF]/10 scrollbar-thin">
      <AttendanceHeader
        nameClass={nameClass}
        alreadyTaken={alreadyTaken}
        hasUnsavedChanges={hasUnsavedChanges}
        loading={loading}
        onBack={handleBack}
      />

      <AttendanceStats
        totalStudents={totalStudents}
        totalPresent={totalPresent}
        totalAbsent={totalAbsent}
        calculateAttendance={calculateAttendance}
        loading={loading}
      />

      <div className="shrink-0 w-full flex flex-col sm:flex-row sm:items-center gap-2.5">
        <AttendanceSearch value={search} onChange={setSearch} />
        <AttendanceActions
          allPresent={allPresent}
          disabled={loading || students.length === 0}
          onMarkAll={toggleMarkAll}
        />
      </div>

      <div className="md:flex-1 md:min-h-0 md:overflow-y-auto bg-[#FFFFFC] rounded-xl border border-gray-200 shadow-sm divide-y divide-gray-200 scrollbar-thumb-[#155DDD]/80 scrollbar-track-[#99A1AF]/10 scrollbar-thin">
        {loading ? (
          <div className="p-4 space-y-3 animate-pulse">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0"
              >
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-full bg-gray-200" />
                  <div className="space-y-1.5">
                    <div className="h-4 w-40 bg-gray-200 rounded" />
                    <div className="h-3 w-20 bg-gray-100 rounded" />
                  </div>
                </div>
                <div className="h-7 w-14 rounded-full bg-gray-200" />
              </div>
            ))}
          </div>
        ) : loadError ? (
          <div className="p-8 text-center space-y-3">
            <p className="text-base font-semibold text-[#263238]">
              Erro ao carregar a lista de alunos.
            </p>
            <Button
              type="button"
              variant="primary"
              onClick={handleRetryLoad}
              className="px-4 py-2 text-sm"
            >
              Tentar novamente
            </Button>
          </div>
        ) : students.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            <p className="font-semibold text-[#263238]">
              Nenhum aluno cadastrado nesta turma.
            </p>
          </div>
        ) : filteredStudents.length === 0 ? (
          <div className="p-8 text-center space-y-2.5">
            <p className="font-semibold text-[#263238]">
              Nenhum aluno encontrado para &ldquo;{search}&rdquo;.
            </p>
            <Button
              type="button"
              variant="secondary"
              onClick={() => setSearch("")}
              className="px-4 py-1.5 text-xs sm:text-sm"
            >
              Limpar busca
            </Button>
          </div>
        ) : (
          filteredStudents.map((student) => (
            <StudentCard
              key={student.id}
              student={student}
              orderNumber={student.orderNumber}
              onToggle={toggleAttendance}
              onJustify={setSelectedStudent}
            />
          ))
        )}
      </div>

      <div className="shrink-0 flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1">
        <p className="text-xs text-gray-500">
          {hasUnsavedChanges
            ? "Você fez alterações nesta chamada. Lembre-se de salvar."
            : alreadyTaken
              ? "Todas as alterações desta chamada estão salvas."
              : "Marque os alunos presentes e clique em Salvar chamada."}
        </p>

        <Button
          type="button"
          variant="success"
          disabled={saving || loading || students.length === 0}
          onClick={saveAttendance}
          className="px-5 py-2.5 text-sm font-bold gap-2 self-stretch sm:self-auto"
        >
          {saving ? (
            <>
              <span
                aria-hidden="true"
                className="inline-block w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin"
              />
              <span>Salvando...</span>
            </>
          ) : (
            <>
              <img
                src="/icons/save-w.svg"
                alt=""
                aria-hidden="true"
                className="w-5 h-5"
              />
              <span>{alreadyTaken ? "Atualizar chamada" : "Salvar chamada"}</span>
            </>
          )}
        </Button>
      </div>

      <JustificationModal
        open={Boolean(selectedStudent)}
        onClose={() => setSelectedStudent(null)}
        onSave={handleSaveJustification}
        studentName={selectedStudent?.name || ""}
        initialValue={selectedStudent?.justification || ""}
        confirmLabel="Confirmar"
      />

      <Modal
        open={leaveModalOpen}
        setOpen={setLeaveModalOpen}
        showCloseButton
        title="Sair sem salvar?"
        subtitle="Você alterou a chamada de hoje e ainda não salvou. Deseja voltar para Turmas perdendo essas alterações?"
        className="max-w-sm"
      >
        <div className="flex gap-2.5 pt-2">
          <Button
            type="button"
            variant="secondary"
            onClick={() => setLeaveModalOpen(false)}
            className="flex-1 text-sm"
          >
            Continuar na chamada
          </Button>
          <Button
            type="button"
            variant="danger"
            onClick={confirmLeave}
            className="flex-1 text-sm"
          >
            Sair sem salvar
          </Button>
        </div>
      </Modal>
    </div>
  );
}
