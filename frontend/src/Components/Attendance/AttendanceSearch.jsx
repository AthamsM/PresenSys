import Input from "../Input";

export function AttendanceSearch({ value, onChange }) {
  return (
    <div className="flex-1 min-w-0">
      <Input
        type="text"
        value={value}
        aria-label="Buscar aluno por nome ou matrícula"
        placeholder="Buscar aluno por nome ou matrícula..."
        onChange={(e) => onChange(e.target.value)}
        className="h-10 bg-[#FFFFFC] border-gray-300 shadow-sm"
        leftIcon={
          <img
            src="/icons/loupe-gray.svg"
            alt=""
            aria-hidden="true"
            className="w-4 h-4"
          />
        }
        rightIcon={
          value ? (
            <button
              type="button"
              onClick={() => onChange("")}
              aria-label="Limpar busca"
              className="w-6 h-6 rounded-md text-gray-400 hover:text-gray-700 hover:bg-gray-100 inline-flex items-center justify-center cursor-pointer transition"
            >
              <span aria-hidden="true" className="text-base leading-none font-bold">
                &times;
              </span>
            </button>
          ) : null
        }
      />
    </div>
  );
}
