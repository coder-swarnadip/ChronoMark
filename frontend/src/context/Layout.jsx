import { Outlet } from "react-router-dom";
import Navbar from "../components/Navbar.jsx";
import Footer from "../components/Footer.jsx";

const Layout = ({
  teacherName,
  studentName,
  isAuthenticated,
  isAuthenticatedStudent,
  setIsAuthenticated,
  setIsAuthenticatedStudent,
}) => {
  return (
    <div className="app-shell relative flex min-h-screen w-full flex-col overflow-x-hidden text-slate-900">
      {/* Navbar */}
       <Navbar
        teacherName={teacherName}
        studentName={studentName}
        isAuthenticated={isAuthenticated}
        isAuthenticatedStudent={isAuthenticatedStudent}
        setIsAuthenticated={setIsAuthenticated}
        setIsAuthenticatedStudent={setIsAuthenticatedStudent}
      />

      {/* Main content */}
      <main className="page-shell w-full flex-grow px-4 sm:px-6">
        <Outlet />
      </main>

      {/* Footer */}
      <Footer />
    </div>
  );
};

export default Layout;
