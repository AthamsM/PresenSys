import Template from "../Layout/Template";
import Classes from "./Classes/index";
import Attendance from "./Attendance";
import Login from "./Login";
import Relatorios from "./Report";
import Page404 from "./404";
import Dashboard from "./Dashboard";
import Logout from "../Controller/Logout";
import Students from "./Students";

const Pages = [
  {
    path: "/*",
    title: "Página não encontrada",
    isPrivate: false,
    component: <Page404 />,
  },
  {
    path: "/",
    title: "Entrar",
    isPrivate: false,
    component: <Login />,
  },
  {
    path: "/login",
    title: "Entrar",
    isPrivate: false,
    component: <Login />,
  },
  {
    path: "/classes",
    title: "Turmas",
    isPrivate: true,
    component: (
      <Template>
        <Classes />
      </Template>
    ),
  },
  {
    path: "/attendance",
    title: "Chamada",
    isPrivate: true,
    component: (
      <Template>
        <Attendance />
      </Template>
    ),
  },
  {
    path: "/reports",
    title: "Relatórios",
    isPrivate: true,
    component: (
      <Template>
        <Relatorios />
      </Template>
    ),
  },
  {
    path: "/dashboard",
    title: "Painel",
    isPrivate: true,
    component: (
      <Template>
        <Dashboard />
      </Template>
    ),
  },
  {
    path: "/logout",
    title: "Saindo",
    isPrivate: false,
    component: <Logout />,
  },
  {
    path: "/students",
    title: "Justificativas",
    isPrivate: true,
    component: (
      <Template>
        <Students />
      </Template>
    ),
  },
];

export default Pages;
