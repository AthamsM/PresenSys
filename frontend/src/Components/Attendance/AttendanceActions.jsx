import Button from "../Button";

export function AttendanceActions({
  allPresent,
  disabled = false,
  onMarkAll,
}) {
  return (
    <div className="flex items-center shrink-0">
      <Button
        type="button"
        variant={allPresent ? "secondary" : "success"}
        disabled={disabled}
        onClick={onMarkAll}
        className="h-10 px-3.5 text-xs sm:text-sm font-bold gap-2"
      >
        {!allPresent && (
          <img
            src="/icons/list-check-w.svg"
            alt=""
            aria-hidden="true"
            className="w-4 h-4"
          />
        )}
        <span>{allPresent ? "Desmarcar todos" : "Marcar todos"}</span>
      </Button>
    </div>
  );
}
