import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import AppNavbar from '../Navbar/AppNavbar';
import authService from '../../services/authService';
import { deliveriesAPI } from '../../services/api';
import './Dashboard.css';

function DeliveryDashboard() {
  const user = authService.getCurrentUser();
  const [stats, setStats] = useState({
    assigned: 0,
    inProgress: 0,
    completed: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      setLoading(true);
      const res = await deliveriesAPI.getByPerson(user.deliveryPersonId);
      const myDeliveries = res.data;

      setStats({
        assigned: myDeliveries.filter(d => d.status === 'ASSIGNED').length,
        inProgress: myDeliveries.filter(d => d.status === 'IN_PROGRESS').length,
        completed: myDeliveries.filter(d => d.status === 'COMPLETED').length
      });
    } catch (error) {
      console.error('Erreur:', error);
    } finally {
      setLoading(false);
    }
  };

  const getTotalDeliveries = () => stats.assigned + stats.inProgress + stats.completed;
  const getCompletionRate = () => {
    const total = getTotalDeliveries();
    if (total === 0) return 0;
    return Math.round((stats.completed / total) * 100);
  };

  return (
    <>
      <AppNavbar title="Dashboard Livreur" />
      <div className="dashboard-container">
        <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '0 24px' }}>
          <div className="dashboard-header">
            <h1 className="dashboard-title">
              <i className="fas fa-shipping-fast" style={{ color: '#10b981' }}></i>
              Espace Livreur
            </h1>
            <p className="dashboard-subtitle">
              {user.firstName} {user.lastName} • {user.vehicleType || 'Véhicule non spécifié'}
            </p>
          </div>

          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-card-header">
                <div className="stat-icon warning">
                  <i className="fas fa-clipboard-check"></i>
                </div>
                <div className="stat-trend">
                  <i className="fas fa-minus"></i>
                </div>
              </div>
              <h3 className="stat-value">{loading ? '...' : stats.assigned}</h3>
              <p className="stat-label">Livraisons Assignées</p>
              <div className="stat-action">
                <Link to="/my-deliveries" className="stat-action-btn">
                  Voir les assignations <i className="fas fa-arrow-right"></i>
                </Link>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-card-header">
                <div className="stat-icon info">
                  <i className="fas fa-truck-moving"></i>
                </div>
                <div className="stat-trend up">
                  <i className="fas fa-arrow-up"></i>
                </div>
              </div>
              <h3 className="stat-value">{loading ? '...' : stats.inProgress}</h3>
              <p className="stat-label">En Cours</p>
              <div className="stat-action">
                <Link to="/my-deliveries" className="stat-action-btn">
                  Gérer les livraisons actives <i className="fas fa-arrow-right"></i>
                </Link>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-card-header">
                <div className="stat-icon success">
                  <i className="fas fa-check-circle"></i>
                </div>
                <div className="stat-trend up">
                  <i className="fas fa-arrow-up"></i>
                </div>
              </div>
              <h3 className="stat-value">{loading ? '...' : stats.completed}</h3>
              <p className="stat-label">Livraisons Terminées</p>
              <div className="stat-action">
                <span style={{ fontSize: '12px', color: '#6b7280' }}>
                  Taux de réussite: {getCompletionRate()}%
                </span>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-card-header">
                <div className="stat-icon primary">
                  <i className="fas fa-chart-bar"></i>
                </div>
                <div className="stat-trend up">
                  <i className="fas fa-arrow-up"></i>
                </div>
              </div>
              <h3 className="stat-value">{loading ? '...' : getTotalDeliveries()}</h3>
              <p className="stat-label">Total Livraisons</p>
              <div className="stat-action">
                <Link to="/my-deliveries" className="stat-action-btn">
                  Voir l'historique <i className="fas fa-arrow-right"></i>
                </Link>
              </div>
            </div>
          </div>

          <div className="content-card">
            <div className="content-card-header">
              <h2 className="content-card-title">
                <i className="fas fa-rocket" style={{ color: '#10b981' }}></i>
                Actions Rapides
              </h2>
            </div>
            <div className="content-card-body">
              <div className="quick-actions-grid">
                <Link to="/my-deliveries" className="quick-action-card">
                  <div className="quick-action-icon">
                    <i className="fas fa-clipboard-list"></i>
                  </div>
                  <p className="quick-action-label">Gérer mes Livraisons</p>
                </Link>

                <Link to="/deliveries" className="quick-action-card">
                  <div className="quick-action-icon">
                    <i className="fas fa-truck-loading"></i>
                  </div>
                  <p className="quick-action-label">Voir toutes les Livraisons</p>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default DeliveryDashboard;