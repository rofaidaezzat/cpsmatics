import Footer from "../components/Footer";
import Navbar from "../components/Navbar";
import { Outlet, useLocation } from "react-router-dom";

const Layout = () => {
  const location = useLocation();

  // Extract current page from pathname
  const currentPage = location.pathname.split('/')[1] || 'home';

  return (
    <>
      <div>
        <Navbar currentPage={currentPage} />
      </div>
      <div className="flex-1 overflow-y-auto overflow-x-hidden bg-slate-50 max-w-full">
        <Outlet />
      </div>
      <div>
        <Footer />
      </div>
    </>
  );
};

export default Layout;
