import { Outlet } from 'react-router-dom';
import { motion } from 'framer-motion';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import BackToTop from '@/components/ui/BackToTop';

const MainLayout = () => (
  <div className="d-flex flex-column min-vh-100">
    <Navbar />
    <motion.main
      className="flex-grow-1 page-transition"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
    >
      <Outlet />
    </motion.main>
    <Footer />
    <BackToTop />
  </div>
);

export default MainLayout;
