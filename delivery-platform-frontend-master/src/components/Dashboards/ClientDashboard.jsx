import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import AppNavbar from '../Navbar/AppNavbar';
import authService from '../../services/authService';
import { ordersAPI } from '../../services/api';
import './Dashboard.css';

function ClientDashboard() {
  const user = authService.getCurrentUser();
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    inDelivery: 0,
    delivered: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      setLoading(true);
      const res = await ordersAPI.getAll();
      const myOrders = res.data.filter(o => o.clientId === user.clientId);

      setStats({
        total: myOrders.length,
        pending: myOrders.filter(o => o.status === 'PENDING').length,
        inDelivery: myOrders.filter(o => o.status === 'IN_DELIVERY').length,
        delivered: myOrders.filter(o => o.status === 'DELIVERED').length
      });
    } catch (error) {
      console.error('Erreur:', error);
    } finally {
      setLoading(false);
    }
  };

  const getDeliveryPercentage = () => {
    if (stats.total === 0) return 0;
    return Math.round((stats.delivered / stats.total) * 100);
  };

  return (
    <>
      <AppNavbar title="Dashboard Client" />
      <div className="dashboard-container">
        <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '0 24px' }}>
          <div className="dashboard-header">
            <h1 className="dashboard-title">
              <i className="fas fa-user-check" style={{ color: '#3b82f6' }}></i>
              Bienvenue, {user.firstName} !
            </h1>
            <p className="dashboard-subtitle">Gérez vos commandes et suivez vos livraisons en temps réel</p>
          </div>

          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-card-header">
                <div className="stat-icon primary">
                  <i className="fas fa-shopping-bag"></i>
                </div>
                <div className="stat-trend up">
                  <i className="fas fa-arrow-up"></i>
                </div>
              </div>
              <h3 className="stat-value">{loading ? '...' : stats.total}</h3>
              <p className="stat-label">Total Commandes</p>
              <div className="stat-action">
                <Link to="/orders" className="stat-action-btn">
                  Voir toutes les commandes <i className="fas fa-arrow-right"></i>
                </Link>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-card-header">
                <div className="stat-icon warning">
                  <i className="fas fa-hourglass-half"></i>
                </div>
                <div className="stat-trend">
                  <i className="fas fa-minus"></i>
                </div>
              </div>
              <h3 className="stat-value">{loading ? '...' : stats.pending}</h3>
              <p className="stat-label">En Attente</p>
              <div className="stat-action">
                <Link to="/orders" className="stat-action-btn">
                  Voir les commandes en attente <i className="fas fa-arrow-right"></i>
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
              <h3 className="stat-value">{loading ? '...' : stats.inDelivery}</h3>
              <p className="stat-label">En Livraison</p>
              <div className="stat-action">
                <Link to="/orders" className="stat-action-btn">
                  Suivre les livraisons <i className="fas fa-arrow-right"></i>
                </Link>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-card-header">
                <div className="stat-icon success">
                  <i className="fas fa-check-double"></i>
                </div>
                <div className="stat-trend up">
                  <i className="fas fa-arrow-up"></i>
                </div>
              </div>
              <h3 className="stat-value">{loading ? '...' : stats.delivered}</h3>
              <p className="stat-label">Livrées</p>
              <div className="stat-action">
                <span style={{ fontSize: '12px', color: '#6b7280' }}>
                  Taux de réussite: {getDeliveryPercentage()}%
                </span>
              </div>
            </div>
          </div>

          <div className="content-card">
            <div className="content-card-header">
              <h2 className="content-card-title">
                <i className="fas fa-rocket" style={{ color: '#3b82f6' }}></i>
                Actions Rapides
              </h2>
            </div>
            <div className="content-card-body">
              <div className="quick-actions-grid">
                <Link to="/orders" className="quick-action-card">
                  <div className="quick-action-icon">
                    <i className="fas fa-list-alt"></i>
                  </div>
                  <p className="quick-action-label">Voir mes Commandes</p>
                </Link>

                <Link to="/orders" className="quick-action-card">
                  <div className="quick-action-icon">
                    <i className="fas fa-cart-plus"></i>
                  </div>
                  <p className="quick-action-label">Nouvelle Commande</p>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default ClientDashboard;