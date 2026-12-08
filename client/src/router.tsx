import { createBrowserRouter, Navigate } from "react-router";
import App from "./App";
import AdminRoute from "./components/auth/AdminRoute";
import HomeRedirect from "./components/auth/HomeRedirect";
import ProtectedRoute from "./components/auth/ProtectedRoute";
import AuthLayout from "./layouts/AuthLayout";
import NotFoundPage from "./pages/NotFoundPage";
import ForgotPasswordPage from "./pages/auth/ForgotPasswordPage";
import LoginPage from "./pages/auth/LoginPage";
import ResetPasswordPage from "./pages/auth/ResetPasswordPage";
import SetPasswordPage from "./pages/auth/SetPasswordPage";
import EmployeesPage from "./pages/admin/EmployeesPage";
import EmployeePage from "./pages/admin/EmployeePage";
import ModulePage from "./pages/modules/ModulePage";
import ContentPage from "./pages/admin/ContentPage";
import TemplateEditPage from "./pages/admin/TemplateEditPage";
import ModulesTab from "./components/content/ModulesTab";
import TemplatesTab from "./components/content/TemplatesTab";
import OrganisationPage from "./pages/admin/OrganisationPage";
import DepartmentsTab from "./components/organisation/DepartmentsTab";
import SystemAccessTab from "./components/organisation/SystemAccessTab";
import SystemAccessPage from "./pages/employee/SystemAccessPage";
import OffboardingPage from "./pages/admin/OffboardingPage";
import CasesTab from "./components/offboarding/CasesTab";
import ChecklistTab from "./components/offboarding/ChecklistTab";
import OffboardingCasePage from "./pages/admin/OffboardingCasePage";
import MyTasksPage from "./pages/employee/MyTasksPage";

// Alle ruter samles her. Nye sider tilføjes som children under App.
export const router = createBrowserRouter([
  // sider uden login
  {
    element: <AuthLayout />,
    children: [
      { path: "/login", element: <LoginPage /> },
      { path: "/forgot-password", element: <ForgotPasswordPage /> },
      { path: "/reset-password", element: <ResetPasswordPage /> },
      { path: "/set-password", element: <SetPasswordPage /> },
    ],
  },

  // sider der kræver login
  {
    element: <ProtectedRoute />,
    children: [
      {
        path: "/",
        element: <App />,
        children: [
          { index: true, element: <HomeRedirect /> },

          // sider for både medarbejdere og admins
          { path: "modules/:id", element: <ModulePage /> },
          { path: "system-access", element: <SystemAccessPage /> },
          { path: "my-tasks", element: <MyTasksPage /> },

          // sider kun for admins
          {
            element: <AdminRoute />,
            children: [
              { path: "employees", element: <EmployeesPage /> },
              { path: "employees/:id", element: <EmployeePage /> },
              {
                path: "content",
                element: <ContentPage />,
                children: [
                  { index: true, element: <Navigate to="modules" replace /> },
                  { path: "modules", element: <ModulesTab /> },
                  { path: "templates", element: <TemplatesTab /> },
                ],
              },
              { path: "content/templates/new", element: <TemplateEditPage /> },
              { path: "content/templates/:id", element: <TemplateEditPage /> },
              {
                path: "offboarding",
                element: <OffboardingPage />,
                children: [
                  {
                    index: true,
                    element: <Navigate to="cases" replace />,
                  },
                  { path: "cases", element: <CasesTab /> },
                  { path: "checklist", element: <ChecklistTab /> },
                ],
              },
              {
                path: "offboarding/cases/:id",
                element: <OffboardingCasePage />,
              },
              {
                path: "organisation",
                element: <OrganisationPage />,
                children: [
                  {
                    index: true,
                    element: <Navigate to="departments" replace />,
                  },
                  { path: "departments", element: <DepartmentsTab /> },
                  { path: "system-access", element: <SystemAccessTab /> },
                ],
              },
            ],
          },

          { path: "*", element: <NotFoundPage /> },
        ],
      },
    ],
  },
]);
