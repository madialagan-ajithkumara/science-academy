import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import LoginPage from "./pages/LoginPage";
import AdminDashboard from "./pages/admin/AdminDashboard";
import StudentsPage from "./pages/admin/StudentsPage";
import TeachersPage from "./pages/admin/TeachersPage";
import ParentsPage from "./pages/admin/ParentsPage";
import SubjectsPage from "./pages/admin/SubjectsPage";
import PaymentsPage from "./pages/admin/PaymentsPage";
import TeacherDashboard from "./pages/teacher/TeacherDashboard";
import TeacherAttendancePage from "./pages/teacher/TeacherAttendancePage";
import TeacherHomeworkPage from "./pages/teacher/TeacherHomeworkPage";
import TeacherResourcesPage from "./pages/teacher/TeacherResourcesPage";
import TeacherQuizzesPage from "./pages/teacher/TeacherQuizzesPage";
import StudentDashboard from "./pages/student/StudentDashboard";
import StudentAttendancePage from "./pages/student/StudentAttendancePage";
import StudentPaymentsPage from "./pages/student/StudentPaymentsPage";
import StudentHomeworkPage from "./pages/student/StudentHomeworkPage";
import StudentResourcesPage from "./pages/student/StudentResourcesPage";
import StudentQuizzesPage from "./pages/student/StudentQuizzesPage";
import ParentDashboard from "./pages/parent/ParentDashboard";
import ParentAttendancePage from "./pages/parent/ParentAttendancePage";
import ParentPaymentsPage from "./pages/parent/ParentPaymentsPage";
import { ProtectedRoute, roleHome } from "./routes/ProtectedRoute";
import { useAuthStore } from "./store/authStore";

function RootRedirect() {
  const user = useAuthStore((s) => s.user);
  return <Navigate to={user ? roleHome(user.role) : "/login"} replace />;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<RootRedirect />} />
        <Route path="/login" element={<LoginPage />} />

        <Route element={<ProtectedRoute allowedRoles={["SUPER_ADMIN"]} />}>
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/students" element={<StudentsPage />} />
          <Route path="/admin/teachers" element={<TeachersPage />} />
          <Route path="/admin/parents" element={<ParentsPage />} />
          <Route path="/admin/subjects" element={<SubjectsPage />} />
          <Route path="/admin/payments" element={<PaymentsPage />} />
        </Route>

        <Route element={<ProtectedRoute allowedRoles={["TEACHER"]} />}>
          <Route path="/teacher" element={<TeacherDashboard />} />
          <Route path="/teacher/attendance" element={<TeacherAttendancePage />} />
          <Route path="/teacher/homework" element={<TeacherHomeworkPage />} />
          <Route path="/teacher/resources" element={<TeacherResourcesPage />} />
          <Route path="/teacher/quizzes" element={<TeacherQuizzesPage />} />
        </Route>

        <Route element={<ProtectedRoute allowedRoles={["STUDENT"]} />}>
          <Route path="/student" element={<StudentDashboard />} />
          <Route path="/student/attendance" element={<StudentAttendancePage />} />
          <Route path="/student/payments" element={<StudentPaymentsPage />} />
          <Route path="/student/homework" element={<StudentHomeworkPage />} />
          <Route path="/student/resources" element={<StudentResourcesPage />} />
          <Route path="/student/quizzes" element={<StudentQuizzesPage />} />
        </Route>

        <Route element={<ProtectedRoute allowedRoles={["PARENT"]} />}>
          <Route path="/parent" element={<ParentDashboard />} />
          <Route path="/parent/attendance" element={<ParentAttendancePage />} />
          <Route path="/parent/payments" element={<ParentPaymentsPage />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
