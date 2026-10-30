import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { LanguageProvider } from './i18n';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { ProtectedRoute, GuestRoute, AdminRoute, SuperAdminRoute } from './routes/RouteGuards';

// Layouts
import AppLayout from './layouts/AppLayout';
import AdminLayout from './layouts/AdminLayout';
import AuthLayout from './layouts/AuthLayout';

// Public & Auth Pages
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import ResetPasswordPage from './pages/ResetPasswordPage';
import VerifyEmailPage from './pages/VerifyEmailPage';

// Member Protected Pages
import OnboardingPage from './pages/OnboardingPage';
import DiscoverPage from './pages/DiscoverPage';
import MatchesPage from './pages/MatchesPage';
import MessagesPage from './pages/MessagesPage';
import ChatPage from './pages/ChatPage';
import ProfilePage from './pages/ProfilePage';
import UserProfilePage from './pages/UserProfilePage';
import MembershipPage from './pages/MembershipPage';
import VerificationPage from './pages/VerificationPage';
import SafetyPage from './pages/SafetyPage';
import NotificationsPage from './pages/NotificationsPage';
import SettingsPage from './pages/SettingsPage';
import FavoritesPage from './pages/FavoritesPage';
import VisitorsPage from './pages/VisitorsPage';
import QuestionnairePage from './pages/QuestionnairePage';
import DatesPage from './pages/DatesPage';
import MatchmakerPage from './pages/MatchmakerPage';
import MeetupsPage from './pages/MeetupsPage';
import MeetupDetailPage from './pages/MeetupDetailPage';
import MyTicketsPage from './pages/MyTicketsPage';

// Admin Console Pages
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import AdminUsersPage from './pages/admin/AdminUsersPage';
import AdminVerificationsPage from './pages/admin/AdminVerificationsPage';
import AdminReportsPage from './pages/admin/AdminReportsPage';
import AdminMatchmakerPage from './pages/admin/AdminMatchmakerPage';
import AdminPaymentsPage from './pages/admin/AdminPaymentsPage';
import AdminAuditLogsPage from './pages/admin/AdminAuditLogsPage';
import AdminSettingsPage from './pages/admin/AdminSettingsPage';
import AdminMeetupsPage from './pages/admin/AdminMeetupsPage';
import AdminCreateMeetupPage from './pages/admin/AdminCreateMeetupPage';
import AdminEditMeetupPage from './pages/admin/AdminEditMeetupPage';
import AdminCheckInPage from './pages/admin/AdminCheckInPage';
import AdminAttendeesPage from './pages/admin/AdminAttendeesPage';
import AdminPlansPage from './pages/admin/AdminPlansPage';

// Error Pages
import NotFoundPage from './pages/NotFoundPage';
import UnauthorizedPage from './pages/UnauthorizedPage';

// Legal & Compliance Pages
import LegalHubPage from './pages/legal/LegalHubPage';
import TermsPage from './pages/legal/TermsPage';
import PrivacyPage from './pages/legal/PrivacyPage';
import RefundPolicyPage from './pages/legal/RefundPolicyPage';
import TicketPolicyPage from './pages/legal/TicketPolicyPage';
import CommunityGuidelinesPage from './pages/legal/CommunityGuidelinesPage';
import GrievancePage from './pages/legal/GrievancePage';
import AccountDeletionPage from './pages/legal/AccountDeletionPage';

// Calling System
import { CallProvider, CallModal } from './calling';
import ErrorBoundary from './components/ErrorBoundary';

function App() {
  return (
    <BrowserRouter>
      <LanguageProvider>
        <AuthProvider>
          <ToastProvider>
            <CallProvider>
              <CallModal />
              <ErrorBoundary>
                <Routes>
                  {/* Landing Page */}
                  <Route path="/" element={<LandingPage />} />

                  {/* Public Legal & Compliance Routes */}
                  <Route path="/legal" element={<LegalHubPage />} />
                  <Route path="/terms" element={<TermsPage />} />
                  <Route path="/privacy" element={<PrivacyPage />} />
                  <Route path="/refund-policy" element={<RefundPolicyPage />} />
                  <Route path="/ticket-policy" element={<TicketPolicyPage />} />
                  <Route path="/community-guidelines" element={<CommunityGuidelinesPage />} />
                  <Route path="/grievance" element={<GrievancePage />} />
                  <Route path="/account-deletion" element={<AccountDeletionPage />} />

            {/* Guest / Auth Routes (AuthLayout) */}
            <Route element={<AuthLayout />}>
              <Route
                path="/login"
                element={
                  <GuestRoute>
                    <LoginPage />
                  </GuestRoute>
                }
              />
              <Route
                path="/register"
                element={
                  <GuestRoute>
                    <RegisterPage />
                  </GuestRoute>
                }
              />
              <Route
                path="/forgot-password"
                element={
                  <GuestRoute>
                    <ForgotPasswordPage />
                  </GuestRoute>
                }
              />
              <Route path="/reset-password" element={<ResetPasswordPage />} />
              <Route path="/verify-email" element={<VerifyEmailPage />} />
            </Route>

            {/* Onboarding (Protected, outside AppLayout for distraction-free completion) */}
            <Route
              path="/onboarding"
              element={
                <ProtectedRoute>
                  <OnboardingPage />
                </ProtectedRoute>
              }
            />

            {/* Member App Routes (Inside AppLayout) */}
            <Route
              element={
                <ProtectedRoute>
                  <AppLayout />
                </ProtectedRoute>
              }
            >
              <Route path="/discover" element={<Navigate to="/meetups" replace />} />
              <Route path="/matches" element={<Navigate to="/meetups" replace />} />
              <Route path="/messages" element={<Navigate to="/meetups" replace />} />
              <Route path="/messages/:matchId" element={<Navigate to="/meetups" replace />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/profile/:userId" element={<Navigate to="/meetups" replace />} />
              <Route path="/membership" element={<MembershipPage />} />
              <Route path="/payment" element={<Navigate to="/membership" replace />} />
              <Route path="/verification" element={<VerificationPage />} />
              <Route path="/safety" element={<SafetyPage />} />
              <Route path="/notifications" element={<NotificationsPage />} />
              <Route path="/settings" element={<SettingsPage />} />
              <Route path="/favorites" element={<Navigate to="/meetups" replace />} />
              <Route path="/visitors" element={<Navigate to="/meetups" replace />} />
              <Route path="/questionnaire" element={<QuestionnairePage />} />
              <Route path="/meetups" element={<MeetupsPage />} />
              <Route path="/meetups/:slug" element={<MeetupDetailPage />} />
              <Route path="/my-tickets" element={<MyTicketsPage />} />
              <Route path="/dates" element={<Navigate to="/meetups" replace />} />
              <Route path="/matchmaker" element={<Navigate to="/meetups" replace />} />
            </Route>

            {/* Admin Console Routes (Inside AdminLayout) */}
            <Route
              path="/admin"
              element={
                <AdminRoute>
                  <AdminLayout />
                </AdminRoute>
              }
            >
              <Route index element={<AdminDashboardPage />} />
              <Route path="meetups" element={<AdminMeetupsPage />} />
              <Route path="meetups/new" element={<AdminCreateMeetupPage />} />
              <Route path="meetups/:id/edit" element={<AdminEditMeetupPage />} />
              <Route path="meetups/:id/checkin" element={<AdminCheckInPage />} />
              <Route path="meetups/:id/attendees" element={<AdminAttendeesPage />} />
              <Route path="plans" element={<AdminPlansPage />} />
              <Route path="users" element={<AdminUsersPage />} />
              <Route path="verifications" element={<AdminVerificationsPage />} />
              <Route path="reports" element={<AdminReportsPage />} />
              <Route path="matchmaker" element={<AdminMatchmakerPage />} />
              <Route
                path="payments"
                element={
                  <AdminRoute>
                    <AdminPaymentsPage />
                  </AdminRoute>
                }
              />
              <Route
                path="audit-logs"
                element={
                  <SuperAdminRoute>
                    <AdminAuditLogsPage />
                  </SuperAdminRoute>
                }
              />
              <Route path="settings" element={<AdminSettingsPage />} />
            </Route>

            {/* Errors & Fallbacks */}
            <Route path="/unauthorized" element={<UnauthorizedPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
              </ErrorBoundary>
            </CallProvider>
          </ToastProvider>
        </AuthProvider>
      </LanguageProvider>
    </BrowserRouter>
  );
}

export default App;