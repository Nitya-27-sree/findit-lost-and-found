import { Routes, Route, Link, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import Home from './pages/Home.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Items from './pages/Items.jsx';
import ItemDetails from './pages/ItemDetails.jsx';
import ReportItem from './pages/ReportItem.jsx';


function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/items" element={<Items />} />
          <Route path="/items/:id" element={<ItemDetails />} />
          <Route path="/items/:id/edit" element={<ReportItem />} />
          <Route path="/report" element={<ReportItem />} />
          <Route
            path="*"
            element={
              <div className="container state-box">
                <h1>Page not found</h1>
                <p>The page you are looking for does not exist.</p>
                <Link className="btn btn-primary" to="/">Back to home</Link>
              </div>
            }
          />
        </Routes>
      </main>
      <Footer />
    </>
  );
}
