import { Outlet } from "react-router-dom";
import Navbar from "../components/common/Navbar";
import Footer from "../components/common/Footer";

/**
 * Primary application shell containing sticky navbar, page outlet, and footer.
 */
export default function MainLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-[#F7FAF8] text-[#1F2937]">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
