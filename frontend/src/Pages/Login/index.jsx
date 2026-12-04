import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import Button from "../../Components/Button";
import Input from "../../Components/Input";
import API from "../../Controller/Api";
import { isAuthenticated } from "../../Utils/auth";

function Login() {
  const { register, handleSubmit } = useForm();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    if (isAuthenticated()) {
      navigate("/dashboard", { replace: true });
      return;
    }

    if (sessionStorage.getItem("sessionExpired")) {
      sessionStorage.removeItem("sessionExpired");
      toast.error("Sua sessão expirou. Faça login novamente.", {
        id: "sessionExpired",
      });
    } else if (sessionStorage.getItem("loggedOut")) {
      sessionStorage.removeItem("loggedOut");
      toast.success("Sessão encerrada com sucesso.", {
        id: "loggedOut",
      });
    }
  }, [navigate]);

  const submitLogin = async (data) => {
    setErrorMessage("");

    try {
      setLoading(true);

      const response = await API.post("/users/login", {
        email: data.email.trim(),
        password: data.password,
      });

      localStorage.setItem("token", response.data.token);
      navigate("/dashboard", { replace: true });
    } catch (error) {
      let message = "Ocorreu um erro ao entrar. Tente novamente.";

      if (!error.response) {
        message =
          "Não foi possível conectar ao servidor. Verifique se o sistema está disponível.";
      } else if ([400, 401, 404].includes(error.response.status)) {
        message = "E-mail ou senha inválidos. Verifique seus dados e tente novamente.";
      }

      setErrorMessage(message);
      toast.error(message, { id: "loginError", duration: 3500 });
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen w-full flex items-center justify-center px-4 py-6 bg-[#DBEAFE]/50 relative overflow-hidden">
      <div
        aria-hidden="true"
        className="h-full w-full bg-[url(/images/login-background.png)] bg-cover bg-center bg-no-repeat scale-110 blur-[0.25rem] fixed inset-0 z-0"
      />

      <form
        onSubmit={handleSubmit(submitLogin)}
        className="w-full max-w-[54rem] p-6 sm:p-8 lg:p-12 flex flex-col lg:flex-row justify-center items-center gap-8 lg:gap-14 bg-[#F0F7FF]/95 backdrop-blur-md border border-white/80 shadow-xl rounded-2xl z-10"
      >
        <img
          src="/images/logo.svg"
          alt="Logo PresenSys"
          className="w-48 sm:w-56 lg:w-80 shrink-0"
        />

        <div className="w-full max-w-sm flex flex-col gap-5 text-[#263238]">
          <div className="text-center lg:text-left">
            <h1 className="font-bold text-2xl sm:text-3xl lg:text-4xl text-[#263238]">
              Bem-vindo(a)!
            </h1>
            <p className="mt-1.5 text-sm sm:text-base font-medium text-[#475569]">
              Faça login para acessar o sistema
            </p>
          </div>

          {errorMessage && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs sm:text-sm font-medium text-red-700"
            >
              {errorMessage}
            </div>
          )}

          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="login-email"
                className="text-sm font-semibold text-[#263238]"
              >
                E-mail
              </label>

              <Input
                id="login-email"
                {...register("email")}
                type="email"
                required
                autoFocus
                autoComplete="email"
                disabled={loading}
                placeholder="seu@email.com"
                className="h-11 bg-[#FFFFFC] border-[#263238]/30 focus:border-[#155DDD]"
                leftIcon={
                  <img
                    src="/icons/email.svg"
                    alt=""
                    aria-hidden="true"
                    className="w-5 h-5"
                  />
                }
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="login-password"
                className="text-sm font-semibold text-[#263238]"
              >
                Senha
              </label>

              <Input
                id="login-password"
                {...register("password")}
                type={showPassword ? "text" : "password"}
                required
                autoComplete="current-password"
                disabled={loading}
                placeholder="Digite sua senha"
                className="h-11 bg-[#FFFFFC] border-[#263238]/30 focus:border-[#155DDD]"
                leftIcon={
                  <img
                    src="/icons/key.svg"
                    alt=""
                    aria-hidden="true"
                    className="w-5 h-5"
                  />
                }
                rightIcon={
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
                    aria-pressed={showPassword}
                    disabled={loading}
                    className="p-1.5 rounded-md hover:bg-gray-100 transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#155DDD] disabled:opacity-40"
                  >
                    <img
                      src={showPassword ? "/icons/eye.svg" : "/icons/eye-slash.svg"}
                      alt=""
                      aria-hidden="true"
                      className="w-5 h-5"
                    />
                  </button>
                }
              />
            </div>
          </div>

          <Button
            type="submit"
            variant="success"
            disabled={loading}
            className="w-full h-11 mt-1 text-sm sm:text-base font-bold uppercase tracking-wide gap-2.5"
          >
            {loading ? (
              <>
                <span
                  aria-hidden="true"
                  className="inline-block w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin"
                />
                <span>Entrando...</span>
              </>
            ) : (
              <>
                <img
                  src="/icons/right-to.svg"
                  alt=""
                  aria-hidden="true"
                  className="w-5 h-5"
                />
                <span>Entrar</span>
              </>
            )}
          </Button>
        </div>
      </form>
    </main>
  );
}

export default Login;
