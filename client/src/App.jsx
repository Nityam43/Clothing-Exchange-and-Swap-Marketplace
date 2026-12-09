import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import { ProtectedRoute, AdminRoute } from './components/ProtectedRoute';

// Pages
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Listings from './pages/Listings';
import Dashboard from './pages/Dashboard';
import CreateListing from './pages/CreateListing';
import EditListing from './pages/EditListing';
import ListingDetails from './pages/ListingDetails';
import SwapDetails from './pages/SwapDetails';
import Chat from './pages/Chat';
import Conversations from './pages/Conversations';
import SwapCalculator from './pages/SwapCalculator';
import Profile from './pages/Profile';
import Footer from './components/Footer';
import BottomDock from './components/BottomDock';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminUsers from './pages/admin/AdminUsers';
import AdminListings from './pages/admin/AdminListings';
import AdminSwaps from './pages/admin/AdminSwaps';
import AdminReports from './pages/admin/AdminReports';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <ScrollToTop />
        <div className="min-h-screen flex flex-col bg-background">
          <Navbar />
          <main className="flex-grow">
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/listings" element={<Listings />} />
              <Route path="/listings/:id" element={<ListingDetails />} />
              <Route path="/calculator" element={<SwapCalculator />} />

              <Route path="/profile/:id" element={<Profile />} />

              {/* Protected User Routes */}
              <Route element={<ProtectedRoute />}>
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/listings/create" element={<CreateListing />} />
                <Route path="/listings/:id/edit" element={<EditListing />} />
                <Route path="/swaps/:id" element={<SwapDetails />} />
                <Route path="/chat" element={<Conversations />} />
                <Route path="/chat/:id" element={<Chat />} />
              </Route>

              {/* Protected Admin Routes */}
              <Route element={<AdminRoute />}>
                <Route path="/admin" element={<AdminDashboard />} />
                <Route path="/admin/users" element={<AdminUsers />} />
                <Route path="/admin/listings" element={<AdminListings />} />
                <Route path="/admin/swaps" element={<AdminSwaps />} />
                <Route path="/admin/reports" element={<AdminReports />} />
              </Route>
            </Routes>
          </main>
          <Footer />
          <BottomDock />
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
