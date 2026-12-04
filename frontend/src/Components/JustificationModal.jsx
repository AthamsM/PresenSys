import { useState } from "react";
import Modal from "./Modal";
import Button from "./Button";

function parseJustification(rawValue) {
  const raw = rawValue || "";
  if (raw.startsWith("Atestado - ")) {
    return { type: "Atestado", text: raw.replace("Atestado - ", "") };
  }
  if (raw.startsWith("Autorização - ")) {
    return { type: "Autorização", text: raw.replace("Autorização - ", "") };
  }
  return { type: "", text: raw };
}

function JustificationForm({
  onClose,
  onSave,
  studentName,
  dateLabel,
  initialValue,
  saving,
  confirmLabel,
}) {
  const initial = parseJustification(initialValue);
  const [text, setText] = useState(initial.text);
  const [type, setType] = useState(initial.type);

  const trimmedText = text.trim();
  const hasExisting = Boolean(initialValue && initialValue.trim());
  const canSave = !saving && (trimmedText.length === 0 || Boolean(type));

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!canSave) return;
    const finalValue = trimmedText ? `${type} - ${trimmedText}` : null;
    onSave(finalValue);
  };

  const handleRemove = () => {
    if (saving) return;
    onSave(null);
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="bg-white border border-gray-200 rounded-lg p-3.5 space-y-2 text-xs sm:text-sm">
        <div className="flex justify-between items-center gap-3">
          <span className="text-gray-500 shrink-0">Aluno</span>
          <span className="font-semibold text-[#263238] text-right truncate">
            {studentName}
          </span>
        </div>

        {dateLabel && (
          <div className="flex justify-between items-center gap-3">
            <span className="text-gray-500 shrink-0">Data</span>
            <span className="font-semibold text-[#263238]">{dateLabel}</span>
          </div>
        )}

        <div className="flex justify-between items-center gap-3">
          <span className="text-gray-500">Situação</span>
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-red-100 text-red-700">
            Ausente
          </span>
        </div>
      </div>

      <div>
        <span className="block text-xs sm:text-sm font-semibold text-[#263238] mb-1.5">
          Tipo de comprovante
        </span>
        <div
          role="radiogroup"
          aria-label="Tipo de comprovante"
          className="grid grid-cols-2 gap-2"
        >
          {["Atestado", "Autorização"].map((option) => {
            const selected = type === option;
            return (
              <label
                key={option}
                className={`flex items-center justify-center gap-2 p-2.5 rounded-lg border text-xs sm:text-sm font-semibold transition cursor-pointer select-none ${
                  selected
                    ? "border-[#155DDD] bg-blue-50 text-[#155DDD] ring-1 ring-[#155DDD]"
                    : "border-gray-300 bg-white hover:bg-gray-50 text-gray-700"
                } ${saving ? "opacity-50 cursor-not-allowed" : ""}`}
              >
                <input
                  type="radio"
                  name="justificationType"
                  value={option}
                  checked={selected}
                  onChange={(e) => setType(e.target.value)}
                  disabled={saving}
                  className="sr-only"
                />
                <span>{option}</span>
              </label>
            );
          })}
        </div>
      </div>

      <div>
        <label
          htmlFor="justification-reason"
          className="block text-xs sm:text-sm font-semibold text-[#263238] mb-1.5"
        >
          Motivo da justificativa
        </label>
        <textarea
          id="justification-reason"
          rows={3}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Digite o motivo (ex.: consulta médica, atestado odontológico...)"
          disabled={saving}
          className="w-full p-3 bg-white border border-gray-300 rounded-lg resize-none outline-none focus:border-[#155DDD] focus:ring-2 focus:ring-[#155DDD]/25 disabled:bg-gray-100 text-xs sm:text-sm text-[#263238]"
        />

        <p className="text-xs text-gray-500 mt-1.5 leading-relaxed">
          {trimmedText && !type ? (
            <span className="text-amber-700 font-medium">
              Selecione &ldquo;Atestado&rdquo; ou &ldquo;Autorização&rdquo; acima para salvar.
            </span>
          ) : trimmedText && type ? (
            <span>
              Será salvo como:{" "}
              <strong className="text-[#263238]">
                &ldquo;{type} - {trimmedText}&rdquo;
              </strong>
            </span>
          ) : (
            <span>Deixe em branco e salve para registrar sem justificativa.</span>
          )}
        </p>
      </div>

      {hasExisting && (
        <div className="pt-1">
          <button
            type="button"
            onClick={handleRemove}
            disabled={saving}
            className="w-full py-2 px-3 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 text-xs sm:text-sm font-semibold transition cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
          >
            Remover justificativa atual
          </button>
        </div>
      )}

      <div className="flex gap-2.5 pt-1">
        <Button
          type="button"
          variant="secondary"
          onClick={onClose}
          disabled={saving}
          className="flex-1 py-2.5 text-xs sm:text-sm"
        >
          Cancelar
        </Button>
        <Button
          type="submit"
          variant="primary"
          disabled={!canSave}
          className="flex-1 py-2.5 text-xs sm:text-sm"
        >
          {saving ? "Salvando..." : confirmLabel}
        </Button>
      </div>
    </form>
  );
}

export default function JustificationModal({
  open,
  onClose,
  onSave,
  studentName,
  dateLabel,
  initialValue = "",
  saving = false,
  confirmLabel = "Salvar",
}) {
  return (
    <Modal
      open={open}
      setOpen={(isOpen) => {
        if (!isOpen && !saving) onClose();
      }}
      preventClose={saving}
      showCloseButton
      title="Justificar falta"
      subtitle="Adicione, altere ou remova a justificativa desta ausência."
      className="max-w-md"
    >
      {open && (
        <JustificationForm
          key={`${studentName}-${dateLabel || ""}-${initialValue || ""}`}
          onClose={onClose}
          onSave={onSave}
          studentName={studentName}
          dateLabel={dateLabel}
          initialValue={initialValue}
          saving={saving}
          confirmLabel={confirmLabel}
        />
      )}
    </Modal>
  );
}
