import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import Auth from './pages/Auth';
import FarmerDashboard from './pages/farmer/FarmerDashboard';
import MLDashboard from './pages/MLDashboard';

// Customer pages
import MarketplaceLayout from './pages/customer/MarketplaceLayout';
import HomePage from './pages/customer/HomePage';
import StoresPage from './pages/customer/StoresPage';
import StorePage from './pages/customer/StorePage';
import ProductPage from './pages/customer/ProductPage';
import CartPage from './pages/customer/CartPage';
import CheckoutPage from './pages/customer/CheckoutPage';
import OrdersPage from './pages/customer/OrdersPage';
import WishlistPage from './pages/customer/WishlistPage';
import ProfilePage from './pages/customer/ProfilePage';

// Admin pages
import AdminLayout from './components/admin/AdminLayout';
import AdminOverview from './pages/admin/AdminOverview';
import FarmerManagement from './pages/admin/FarmerManagement';
import CustomerManagement from './pages/admin/CustomerManagement';
import StoreManagement from './pages/admin/StoreManagement';
import ProductManagement from './pages/admin/ProductManagement';
import OrderManagement from './pages/admin/OrderManagement';
import ReviewManagement from './pages/admin/ReviewManagement';
import Reports from './pages/admin/Reports';
import AIDashboard from './pages/admin/AIDashboard';
import Announcements from './pages/admin/Announcements';
import SystemLogs from './pages/admin/SystemLogs';
import Settings from './pages/admin/Settings';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<Auth />} />
        <Route path="/farmer-dashboard" element={<FarmerDashboard />} />
        <Route path="/ml-dashboard" element={<MLDashboard />} />
        
        {/* Redirect old routes */}
        <Route path="/customer-dashboard" element={<Navigate to="/shop" />} />
        <Route path="/admin-dashboard" element={<Navigate to="/admin" />} />

        {/* New Admin Routes */}
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminOverview />} />
          <Route path="farmers" element={<FarmerManagement />} />
          <Route path="customers" element={<CustomerManagement />} />
          <Route path="stores" element={<StoreManagement />} />
          <Route path="products" element={<ProductManagement />} />
          <Route path="orders" element={<OrderManagement />} />
          <Route path="reviews" element={<ReviewManagement />} />
          <Route path="reports" element={<Reports />} />
          <Route path="ai-dashboard" element={<AIDashboard />} />
          <Route path="announcements" element={<Announcements />} />
          <Route path="logs" element={<SystemLogs />} />
          <Route path="settings" element={<Settings />} />
        </Route>

        {/* New Customer Marketplace Routes */}
        <Route path="/shop" element={<MarketplaceLayout />}>
          <Route index element={<HomePage />} />
          <Route path="stores" element={<StoresPage />} />
          <Route path="store/:id" element={<StorePage />} />
          <Route path="product/:id" element={<ProductPage />} />
          <Route path="cart" element={<CartPage />} />
          <Route path="checkout" element={<CheckoutPage />} />
          <Route path="orders" element={<OrdersPage />} />
          <Route path="wishlist" element={<WishlistPage />} />
          <Route path="profile" element={<ProfilePage />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
