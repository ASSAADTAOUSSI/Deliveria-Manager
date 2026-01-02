import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import AppNavbar from '../Navbar/AppNavbar';
import { clientsAPI, ordersAPI, deliveryPersonsAPI, deliveriesAPI } from '../../services/api';
import './Dashboard.css';

function AdminDashboard() {
  const [stats, setStats] = useState({
    clients: 0,
    orders: 0,
    deliveryPersons: 0,
    deliveries: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      setLoading(true);
      const [clientsRes, ordersRes, personsRes, deliveriesRes] = await Promise.all([
        clientsAPI.getAll(),
        ordersAPI.getAll(),
        deliveryPersonsAPI.getAll(),
        deliveriesAPI.getAll()
      ]);

      setStats({
        clients: clientsRes.data.length,
        orders: ordersRes.data.length,
        deliveryPersons: personsRes.data.length,
        deliveries: deliveriesRes.data.length
      });
    } catch (error) {
      console.error('Erreur:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <AppNavbar title="Dashboard Administrateur" />
      <div className="dashboard-container">
        <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '0 24px' }}>
          <div className="dashboard-header">
            <h1 className="dashboard-title">
              <i className="fas fa-tachometer-alt" style={{ color: '#667eea' }}></i>
              Dashboard Administrateur
            </h1>
            <p className="dashboard-subtitle">Vue d'ensemble complète de la plateforme de livraison</p>
          </div>

          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-card-header">
                <div className="stat-icon primary">
                  <i className="fas fa-user-friends"></i>
                </div>
                <div className="stat-trend up">
                  <i className="fas fa-arrow-up"></i>
                </div>
              </div>
              <h3 className="stat-value">{loading ? '...' : stats.clients}</h3>
              <p className="stat-label">Clients Actifs</p>
              <div className="stat-action">
                <Link to="/clients" className="stat-action-btn">
                  Gérer les clients <i className="fas fa-arrow-right"></i>
                </Link>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-card-header">
                <div className="stat-icon warning">
                  <i className="fas fa-shopping-bag"></i>
                </div>
                <div className="stat-trend up">
                  <i className="fas fa-arrow-up"></i>
                </div>
              </div>
              <h3 className="stat-value">{loading ? '...' : stats.orders}</h3>
              <p className="stat-label">Commandes Totales</p>
              <div className="stat-action">
                <Link to="/orders" className="stat-action-btn">
                  Voir les commandes <i className="fas fa-arrow-right"></i>
                </Link>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-card-header">
                <div className="stat-icon success">
                  <i className="fas fa-user-check"></i>
                </div>
                <div className="stat-trend up">
                  <i className="fas fa-arrow-up"></i>
                </div>
              </div>
              <h3 className="stat-value">{loading ? '...' : stats.deliveryPersons}</h3>
              <p className="stat-label">Livreurs Disponibles</p>
              <div className="stat-action">
                <Link to="/delivery-persons" className="stat-action-btn">
                  Gérer les livreurs <i className="fas fa-arrow-right"></i>
                </Link>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-card-header">
                <div className="stat-icon info">
                  <i className="fas fa-route"></i>
                </div>
                <div className="stat-trend up">
                  <i className="fas fa-arrow-up"></i>
                </div>
              </div>
              <h3 className="stat-value">{loading ? '...' : stats.deliveries}</h3>
              <p className="stat-label">Livraisons Actives</p>
              <div className="stat-action">
                <Link to="/deliveries" className="stat-action-btn">
                  Voir les livraisons <i className="fas fa-arrow-right"></i>
                </Link>
              </div>
            </div>
          </div>

          <div className="content-card">
            <div className="content-card-header">
              <h2 className="content-card-title">
                <i className="fas fa-rocket" style={{ color: '#667eea' }}></i>
                Accès Rapides
              </h2>
            </div>
            <div className="content-card-body">
              <div className="quick-actions-grid">
                <Link to="/clients" className="quick-action-card">
                  <div className="quick-action-icon">
                    <i className="fas fa-users-cog"></i>
                  </div>
                  <p className="quick-action-label">Gestion des Clients</p>
                </Link>

                <Link to="/orders" className="quick-action-card">
                  <div className="quick-action-icon">
                    <i className="fas fa-clipboard-list"></i>
                  </div>
                  <p className="quick-action-label">Gestion des Commandes</p>
                </Link>

                <Link to="/deliveries" className="quick-action-card">
                  <div className="quick-action-icon">
                    <i className="fas fa-truck-loading"></i>
                  </div>
                  <p className="quick-action-label">Gestion des Livraisons</p>
                </Link>

                <Link to="/delivery-persons" className="quick-action-card">
                  <div className="quick-action-icon">
                    <i className="fas fa-user-tie"></i>
                  </div>
                  <p className="quick-action-label">Gestion des Livreurs</p>
                </Link>

                <Link to="/assign-delivery" className="quick-action-card">
                  <div className="quick-action-icon">
                    <i className="fas fa-hand-holding-box"></i>
                  </div>
                  <p className="quick-action-label">Assigner des Livraisons</p>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default AdminDashboard;