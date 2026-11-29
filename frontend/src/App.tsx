import { BrowserRouter, Link, Navigate, Route, Routes } from 'react-router';

import { AuthProvider } from './services/auth-context';
import ProtectedRoute from './components/ProtectedRoute';
import DashboardLayout from './layouts/DashboardLayout';

import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import VerifyEmailPage from './pages/VerifyEmailPage';
import ResendVerificationPage from './pages/ResendVerificationPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import ResetPasswordPage from './pages/ResetPasswordPage';
import DashboardPage from './pages/DashboardPage';
import {
  LecturesPage,
  SearchPage,
  VenuesPage,
  ReportsPage,
  ReportCreatePage,
  MyReportsPage,
  ReportDetailPage,
  ReportClarificationPage,
  ReportCorrectionPage,
  UpdateDetailPage,
  SessionExpiredPage,
  PublishedUpdatesPage,
  UpdatesPage,
  NotificationsPage,
  NotificationDetailPage,
  HelpCentrePage,
  FeedbackPage,
  ProfilePage,
  SettingsPage,
  ReviewerDashboardPage,
  ReviewQueuePage,
  ReviewDetailPage,
  AdminReviewersPage,
  UnauthorizedPage,
  SystemStatusPage,
  OfflineAccessPage,
  WelcomePage,
  AccessGuidePage,
} from './pages/PortalPages';

const NotFoundPage = () => (
  <div className="not-found-page">
    <h1>404</h1>
    <h2>Page not found</h2>
    <p>The page you're looking for doesn't exist.</p>
    <Link to="/dashboard">Return to dashboard</Link>
  </div>
);

const App = () => (
  <BrowserRouter>
    <AuthProvider>
      <Routes>
        <Route path="/" element={<Navigate to="/welcome" replace />} />
        <Route path="/welcome" element={<WelcomePage />} />
        <Route path="/access-guide" element={<AccessGuidePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/verify-email" element={<VerifyEmailPage />} />
        <Route path="/resend-verification" element={<ResendVerificationPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="/session-expired" element={<SessionExpiredPage />} />

        <Route element={<ProtectedRoute />}>
          <Route element={<DashboardLayout />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/lectures" element={<LecturesPage />} />
            <Route path="/search" element={<SearchPage />} />
            <Route path="/updates" element={<UpdatesPage />} />
            <Route path="/updates/:updateId" element={<UpdateDetailPage />} />
            <Route path="/venues" element={<VenuesPage />} />
            <Route path="/reports" element={<ReportsPage />} />
            <Route path="/reports/new" element={<ReportCreatePage />} />
            <Route path="/my-reports" element={<MyReportsPage />} />
            <Route path="/my-reports/:reportId" element={<ReportDetailPage />} />
            <Route path="/my-reports/:reportId/clarification" element={<ReportClarificationPage />} />
            <Route path="/my-reports/:reportId/correction" element={<ReportCorrectionPage />} />
            <Route path="/notifications" element={<NotificationsPage />} />
            <Route path="/notifications/:notificationId" element={<NotificationDetailPage />} />
            <Route path="/help" element={<HelpCentrePage />} />
            <Route path="/feedback" element={<FeedbackPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/unauthorized" element={<UnauthorizedPage />} />
            <Route path="/system-status" element={<SystemStatusPage />} />
            <Route path="/offline" element={<OfflineAccessPage />} />
          </Route>
        </Route>

        <Route element={<ProtectedRoute allowedRoles={['STUDENT_MODERATOR', 'ACADEMIC_REPRESENTATIVE', 'PLATFORM_ADMIN']} />}>
          <Route element={<DashboardLayout />}>
            <Route path="/reviewer" element={<ReviewerDashboardPage />} />
            <Route path="/reviewer/queue" element={<ReviewQueuePage />} />
            <Route path="/reviewer/published" element={<PublishedUpdatesPage />} />
            <Route path="/reviewer/reports/:reportId" element={<ReviewDetailPage />} />
          </Route>
        </Route>

        <Route element={<ProtectedRoute allowedRoles={['PLATFORM_ADMIN']} />}>
          <Route element={<DashboardLayout />}>
            <Route path="/admin/reviewers" element={<AdminReviewersPage />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </AuthProvider>
  </BrowserRouter>
);

export default App;
