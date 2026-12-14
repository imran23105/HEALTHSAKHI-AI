import { useEffect } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import AdminRoute from "./components/common/AdminRoute";
import ProtectedRoute from "./components/common/ProtectedRoute";
import AdminLayout from "./layouts/AdminLayout";
import DashboardLayout from "./layouts/DashboardLayout";
import MainLayout from "./layouts/MainLayout";
import AboutPage from "./pages/AboutPage";
import ConditionsPage from "./pages/ConditionsPage";
import ContactPage from "./pages/ContactPage";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";
import HealthToolsPage from "./pages/HealthToolsPage";
import HomePage from "./pages/HomePage";
import LoginPage from "./pages/LoginPage";
import NotFoundPage from "./pages/NotFoundPage";
import PrivacyPolicyPage from "./pages/PrivacyPolicyPage";
import RegisterPage from "./pages/RegisterPage";
import ResetPasswordPage from "./pages/ResetPasswordPage";
import ResourcesPage from "./pages/ResourcesPage";
import TermsPage from "./pages/TermsPage";
import AdminDashboardPage from "./pages/admin/AdminDashboardPage";
import ManageArticlesPage from "./pages/admin/ManageArticlesPage";
import ManageChallengesPage from "./pages/admin/ManageChallengesPage";
import ManageConditionsPage from "./pages/admin/ManageConditionsPage";
import ManageUsersPage from "./pages/admin/ManageUsersPage";
import AnalysisHistoryPage from "./pages/dashboard/AnalysisHistoryPage";
import ConditionDetailsPage from "./pages/dashboard/ConditionDetailsPage";
import DailyChallengesPage from "./pages/dashboard/DailyChallengesPage";
import DashboardConditionsPage from "./pages/dashboard/DashboardConditionsPage";
import DashboardPage from "./pages/dashboard/DashboardPage";
import ExercisePlannerPage from "./pages/dashboard/ExercisePlannerPage";
import FactCheckerPage from "./pages/dashboard/FactCheckerPage";
import HealthProfilePage from "./pages/dashboard/HealthProfilePage";
import NutritionGuidePage from "./pages/dashboard/NutritionGuidePage";
import ProductCheckerPage from "./pages/dashboard/ProductCheckerPage";
import RemindersPage from "./pages/dashboard/RemindersPage";
import SettingsPage from "./pages/dashboard/SettingsPage";

function ScrollManager() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: "smooth" });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [pathname, hash]);

  return null;
}

export default function App() {
  return (
    <>
      <ScrollManager />
      <Routes>
        {/* Public Pages */}
        <Route element={<MainLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/tools" element={<HealthToolsPage />} />
          <Route path="/conditions" element={<ConditionsPage />} />
          <Route
            path="/conditions/:slug"
            element={<ConditionDetailsPage backTo="/conditions" />}
          />
          <Route path="/resources" element={<ResourcesPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
          <Route path="/terms" element={<TermsPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>

        {/* Protected User Dashboard Pages */}
        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<DashboardLayout />}>
            <Route index element={<DashboardPage />} />
            <Route path="fact-checker" element={<FactCheckerPage />} />
            <Route path="history" element={<AnalysisHistoryPage />} />
            <Route path="product-checker" element={<ProductCheckerPage />} />
            <Route path="conditions" element={<DashboardConditionsPage />} />
            <Route path="conditions/:slug" element={<ConditionDetailsPage />} />
            <Route path="exercise-planner" element={<ExercisePlannerPage />} />
            <Route path="nutrition-guide" element={<NutritionGuidePage />} />
            <Route path="reminders" element={<RemindersPage />} />
            <Route path="challenges" element={<DailyChallengesPage />} />
            <Route path="profile" element={<HealthProfilePage />} />
            <Route path="settings" element={<SettingsPage />} />
          </Route>
        </Route>

        {/* Protected Admin Pages */}
        <Route element={<AdminRoute />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboardPage />} />
            <Route path="users" element={<ManageUsersPage />} />
            <Route path="conditions" element={<ManageConditionsPage />} />
            <Route path="articles" element={<ManageArticlesPage />} />
            <Route path="challenges" element={<ManageChallengesPage />} />
          </Route>
        </Route>
      </Routes>
    </>
  );
}
