import { useNavigate } from "react-router-dom";
import Button from "../../Components/Button";
import { isAuthenticated } from "../../Utils/auth";

function Page404() {
  const navigate = useNavigate();
  const loggedIn = isAuthenticated();

  return (
    <main className="min-h-screen w-full px-4 py-8 flex flex-col justify-center items-center gap-8 bg-[#F9FBFC] text-center">
      <div className="flex flex-col items-center gap-4 max-w-lg">
        <div className="flex flex-col sm:flex-row items-center gap-4">
          <img
            src="/images/robot.svg"
            alt="Ilustração de robô indicando página não encontrada"
            className="w-32 sm:w-44"
          />

          <h1 className="font-blokan text-7xl sm:text-9xl text-[#155DDD] leading-none">
            404
          </h1>
        </div>

        <h2 className="text-xl sm:text-2xl font-bold text-[#263238]">
          Página não encontrada
        </h2>

        <p className="text-sm sm:text-base text-gray-600">
          O endereço que você tentou acessar não existe ou foi movido. Use uma
          das opções abaixo para continuar.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto">
        <Button
          type="button"
          variant="secondary"
          onClick={() => navigate(-1)}
          className="w-full sm:w-auto px-5 py-2.5 text-sm"
        >
          Voltar à página anterior
        </Button>

        <Button
          type="button"
          variant="primary"
          onClick={() => navigate(loggedIn ? "/dashboard" : "/", { replace: true })}
          className="w-full sm:w-auto px-5 py-2.5 text-sm"
        >
          {loggedIn ? "Ir para o painel" : "Ir para o login"}
        </Button>
      </div>
    </main>
  );
}

export default Page404;
