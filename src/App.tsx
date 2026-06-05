import { Routes, Route } from 'react-router-dom'
import MainLayout from './views/components/mainLayout'
import AuthGuard from './views/components/authGuard'
import AdminGuard from './views/components/adminGuard'
import AdminLayout from './views/components/adminLayout'
import LoginScreen from './views/screens/loginScreen'
import RegisterScreen from './views/screens/registerScreen'
import ProfileSetupScreen from './views/screens/profileSetupScreen'
import DashboardScreen from './views/screens/dashboardScreen'
import ProfileDashboardScreen from './views/screens/profileDashboardScreen'
import Chapter2Screen from './views/screens/chapter2Screen'
import Chapter7ListScreen from './views/screens/chapter7ListScreen'
import Chapter7Screen from './views/screens/chapter7Screen'
import APActivityScreen from './views/screens/apActivityScreen'
import RobotManualScreen from './views/screens/robotManualScreen'
import TestScreen from './views/screens/testScreen'
import QuestionnaireScreen from './views/screens/questionnaireScreen'
import AdminDashboardScreen from './views/screens/adminDashboardScreen'
import AdminUsersScreen from './views/screens/adminUsersScreen'
import AdminLogsScreen from './views/screens/adminLogsScreen'
import AdminQuestionsScreen from './views/screens/adminQuestionsScreen'
import AdminStudentDetailScreen from './views/screens/adminStudentDetailScreen'

function App() {
    return (
        <Routes>
            {/* ── Auth Routes (public) ── */}
            <Route path="/login" element={<LoginScreen />} />
            <Route path="/register" element={<RegisterScreen />} />
            <Route path="/profile-setup" element={<ProfileSetupScreen />} />

            {/* ── Protected Routes (browser with login) ── */}
            <Route path="/" element={
                <AuthGuard>
                    <MainLayout />
                </AuthGuard>
            }>
                <Route index element={<DashboardScreen />} />
                <Route path="profile" element={<ProfileDashboardScreen />} />
                <Route path="chapter2" element={<Chapter2Screen />} />
                <Route path="chapter7" element={<Chapter7ListScreen />} />
                <Route path="test/:type/:chapter" element={<TestScreen />} />
                <Route path="questionnaire/:chapter" element={<QuestionnaireScreen />} />
            </Route>

            {/* ── Admin Routes ── */}
            <Route path="/admin" element={
                <AdminGuard>
                    <AdminLayout />
                </AdminGuard>
            }>
                <Route index element={<AdminDashboardScreen />} />
                <Route path="users" element={<AdminUsersScreen />} />
                <Route path="logs" element={<AdminLogsScreen />} />
                <Route path="questions" element={<AdminQuestionsScreen />} />
                <Route path="users/:id" element={<AdminStudentDetailScreen />} />
            </Route>

            {/* ── Embedded Routes (React Native WebView — no auth guard, token injected) ── */}
            <Route path="/embed/chapter7" element={<Chapter7Screen isEmbedded />} />
            <Route path="/embed/ap-k7-02" element={<APActivityScreen activityId="ap-k7-02" />} />
            <Route path="/embed/ap-k7-03" element={<APActivityScreen activityId="ap-k7-03" />} />
            <Route path="/embed/ap-k7-04" element={<APActivityScreen activityId="ap-k7-04" />} />
            <Route path="/embed/ap-k7-08" element={<RobotManualScreen />} />
        </Routes>
    )
}

export default App
