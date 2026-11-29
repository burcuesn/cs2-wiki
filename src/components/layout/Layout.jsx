import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Navbar from './Navbar.jsx';
import Footer from './Footer.jsx';
import RadioPlayer from '../radio/RadioPlayer.jsx';

// Page shell shared by every route
export default function Layout() {
  const { pathname } = useLocation();

  // Scroll to top whenever the page (not just the query string) changes
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="flex min-h-screen flex-col bg-ink text-text">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <RadioPlayer />
    </div>
  );
}
