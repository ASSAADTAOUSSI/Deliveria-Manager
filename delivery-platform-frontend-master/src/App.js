import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import './App.css';

// Theme
import { ThemeProvider } from './context/ThemeContext';

// Auth
import Login from './components/Auth/Login';
import ProtectedRoute from './components/Auth/ProtectedRoute';

// Dashboards
import AdminDashboard from './components/Dashboards/AdminDashboard';
import ClientDashboard from './components/Dashboards/ClientDashboard';
import DeliveryDashboard from './components/Dashboards/DeliveryDashboard';

// Pages
import ClientsPage from './components/Clients/ClientsPage';
import OrdersPage from './components/Orders/OrdersPage';
import DeliveriesPage from './components/Deliveries/DeliveriesPage';
import DeliveryPersonsManagement from './components/Deliveries/DeliveryPersonsManagement';
import AssignDeliveryPage from './components/Deliveries/AssignDeliveryPage';
import MyDeliveriesPage from './components/Deliveries/MyDeliveriesPage';

function App() {
  return (
    <ThemeProvider>
      <Router>
        <div className="App">
          <Routes>
          {/* Route publique */}
          <Route path="/login" element={<Login />} />

          {/* Dashboards protégés */}
          <Route
            path="/admin-dashboard"
            element={
              <ProtectedRoute requiredRole="ADMIN">
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/client-dashboard"
            element={
              <ProtectedRoute requiredRole="CLIENT">
                <ClientDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/delivery-dashboard"
            element={
              <ProtectedRoute requiredRole="DELIVERY_PERSON">
                <DeliveryDashboard />
              </ProtectedRoute>
            }
          />

          {/* Pages protégées */}
          <Route
            path="/clients"
            element={
              <ProtectedRoute requiredRole="ADMIN">
                <ClientsPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/orders"
            element={
              <ProtectedRoute>
                <OrdersPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/deliveries"
            element={
              <ProtectedRoute allowedRoles={['ADMIN', 'DELIVERY_PERSON']}>
                <DeliveriesPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/delivery-persons"
            element={
              <ProtectedRoute requiredRole="ADMIN">
                <DeliveryPersonsManagement />
              </ProtectedRoute>
            }
          />

          {/* NOUVELLE ROUTE - Assignation */}
          <Route
            path="/assign-delivery"
            element={
              <ProtectedRoute requiredRole="ADMIN">
                <AssignDeliveryPage />
              </ProtectedRoute>
            }
          />
          <Route
  path="/my-deliveries"
  element={
    <ProtectedRoute requiredRole="DELIVERY_PERSON">
      <MyDeliveriesPage />
    </ProtectedRoute>
  }
/>

          {/* Redirection par défaut */}
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </div>
      </Router>
    </ThemeProvider>
  );
}

export default App;