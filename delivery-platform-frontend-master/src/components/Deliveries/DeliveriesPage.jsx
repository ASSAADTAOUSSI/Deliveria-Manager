import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import AppNavbar from '../Navbar/AppNavbar';
import authService from '../../services/authService';
import { deliveriesAPI, deliveryPersonsAPI } from '../../services/api';

function DeliveriesPage() {
  const user = authService.getCurrentUser();
  const [deliveries, setDeliveries] = useState([]);
  const [deliveryPersons, setDeliveryPersons] = useState([]);
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState({ show: false, message: '', type: '' });
  const [stats, setStats] = useState({
    assigned: 0,
    inProgress: 0,
    completed: 0
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [deliveriesRes, personsRes] = await Promise.all([
        deliveriesAPI.getAll(),
        deliveryPersonsAPI.getAll()
      ]);

      let deliveriesData = deliveriesRes.data;

      // Filtrer selon le rôle
      if (user.role === 'DELIVERY_PERSON') {
        deliveriesData = deliveriesData.filter(
          d => d.deliveryPersonId === user.deliveryPersonId
        );
      }

      setDeliveries(deliveriesData);
      setDeliveryPersons(personsRes.data);

      // Calculer les stats
      const assigned = deliveriesData.filter(d => d.status === 'ASSIGNED').length;
      const inProgress = deliveriesData.filter(d => d.status === 'IN_PROGRESS').length;
      const completed = deliveriesData.filter(d => d.status === 'COMPLETED').length;

      setStats({ assigned, inProgress, completed });
      showAlert('Données chargées avec succès!', 'success');
    } catch (error) {
      console.error('Erreur:', error);
      showAlert('Erreur lors du chargement des données', 'danger');
    } finally {
      setLoading(false);
    }
  };

  const showAlert = (message, type) => {
    setAlert({ show: true, message, type });
    setTimeout(() => setAlert({ show: false, message: '', type: '' }), 5000);
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR') + ' ' + date.toLocaleTimeString('fr-FR');
  };

  const formatStatus = (status) => {
    const statusMap = {
      ASSIGNED: 'Assignée',
      IN_PROGRESS: 'En cours',
      COMPLETED: 'Terminée',
      FAILED: 'Échec'
    };
    return statusMap[status] || status;
  };

  const getDeliveryPersonName = (deliveryPersonId) => {
    const person = deliveryPersons.find(p => p.id === deliveryPersonId);
    return person ? `${person.firstName} ${person.lastName}` : `#${deliveryPersonId}`;
  };

  const getPageTitle = () => {
    return user.role === 'DELIVERY_PERSON' ? 'Mes Livraisons' : 'Gestion des Livraisons';
  };

  return (
    <>
      <AppNavbar title={getPageTitle()} gradient="gradient-blue" />
      <div className="page-container gradient-blue">
        <div className="container">
          {/* Alert */}
          {alert.show && (
            <div className={`alert alert-${alert.type} alert-dismissible fade show`} role="alert">
              {alert.message}
              <button
                type="button"
                className="btn-close"
                onClick={() => setAlert({ show: false, message: '', type: '' })}
              ></button>
            </div>
          )}

          {/* Loading */}
          {loading && (
            <div className="text-center my-5">
              <div className="spinner-border text-light" role="status">
                <span className="visually-hidden">Chargement...</span>
              </div>
              <p className="text-light mt-3">Chargement...</p>
            </div>
          )}

          {/* Stats */}
          <div className="row mb-4">
            <div className="col-md-4">
              <div className="stats-card">
                <i className="fas fa-clipboard-list fa-3x text-warning mb-3"></i>
                <h2 className="fw-bold">{stats.assigned}</h2>
                <p className="text-muted">Assignées</p>
              </div>
            </div>
            <div className="col-md-4">
              <div className="stats-card">
                <i className="fas fa-truck fa-3x text-primary mb-3"></i>
                <h2 className="fw-bold">{stats.inProgress}</h2>
                <p className="text-muted">En Cours</p>
              </div>
            </div>
            <div className="col-md-4">
              <div className="stats-card">
                <i className="fas fa-check-double fa-3x text-success mb-3"></i>
                <h2 className="fw-bold">{stats.completed}</h2>
                <p className="text-muted">Terminées</p>
              </div>
            </div>
          </div>

          {/* Header */}
          <div className="card mb-4">
            <div className="card-body">
              <div className="row align-items-center">
                <div className="col-md-6">
                  <h4 className="mb-0">
                    <i className="fas fa-truck text-info"></i> {getPageTitle()}
                  </h4>
                  <small className="text-muted">
                    {user.role === 'DELIVERY_PERSON' 
                      ? 'Vos livraisons assignées' 
                      : 'Toutes les livraisons'}
                  </small>
                </div>
                <div className="col-md-6 text-end">
                  <button className="btn btn-outline-secondary" onClick={loadData}>
                    <i className="fas fa-sync-alt"></i> Actualiser
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Info Alert */}
          <div className="alert alert-info">
            <h5>
              <i className="fas fa-info-circle"></i> Informations
            </h5>
            <p className="mb-0">
              {user.role === 'DELIVERY_PERSON' 
                ? 'Vous voyez uniquement vos livraisons assignées. Mettez à jour leur statut au fur et à mesure.' 
                : 'Gérez toutes les livraisons de la plateforme. Assignez des commandes aux livreurs disponibles.'}
            </p>
          </div>

          {/* Deliveries Table */}
          <div className="card">
            <div className="card-header gradient-blue card-header-gradient">
              <h5 className="mb-0">
                <i className="fas fa-list"></i> Liste des Livraisons
                <span className="badge bg-light text-dark ms-2">
                  {deliveries.length} livraison(s)
                </span>
              </h5>
            </div>
            <div className="card-body p-0">
              <div className="table-responsive">
                <table className="table table-hover mb-0">
                  <thead className="table-light">
                    <tr>
                      <th><i className="fas fa-hashtag me-2"></i>ID</th>
                      <th><i className="fas fa-shopping-cart me-2"></i>Commande ID</th>
                      <th><i className="fas fa-user-circle me-2"></i>Livreur</th>
                      <th><i className="fas fa-info-circle me-2"></i>Statut</th>
                      <th><i className="fas fa-calendar-check me-2"></i>Assignée le</th>
                      <th><i className="fas fa-calendar-times me-2"></i>Terminée le</th>
                    </tr>
                  </thead>
                  <tbody>
                    {deliveries.length === 0 ? (
                      <tr>
                        <td colSpan="6" className="text-center py-5">
                          <i className="fas fa-inbox fa-3x text-muted mb-3 d-block"></i>
                          <p className="text-muted">Aucune livraison trouvée</p>
                        </td>
                      </tr>
                    ) : (
                      deliveries.map((delivery) => (
                        <tr key={delivery.id}>
                          <td>
                            <strong>#{delivery.id}</strong>
                          </td>
                          <td>
                            <span className="badge bg-warning">Commande #{delivery.orderId}</span>
                          </td>
                          <td>
                            <i className="fas fa-user-circle text-primary"></i>{' '}
                            {getDeliveryPersonName(delivery.deliveryPersonId)}
                          </td>
                          <td>
                            <span className={`status-badge status-${delivery.status}`}>
                              {formatStatus(delivery.status)}
                            </span>
                          </td>
                          <td>
                            <i className="fas fa-clock text-muted me-1"></i>
                            <small className="text-muted">
                              {formatDate(delivery.assignedAt)}
                            </small>
                          </td>
                          <td>
                            <i className="fas fa-clock text-muted me-1"></i>
                            <small className="text-muted">
                              {formatDate(delivery.completedAt)}
                            </small>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Delivery Persons */}
          {user.role === 'ADMIN' && (
            <div className="card mt-4">
              <div className="card-header gradient-blue card-header-gradient">
                <h5 className="mb-0">
                  <i className="fas fa-users"></i> Livreurs
                  <span className="badge bg-light text-dark ms-2">
                    {deliveryPersons.length} livreur(s)
                  </span>
                </h5>
              </div>
              <div className="card-body">
                <div className="row">
                  {deliveryPersons.map((person) => (
                    <div key={person.id} className="col-md-4 mb-3">
                      <div className="card h-100">
                        <div className="card-body text-center">
                          <i className="fas fa-user-circle fa-3x text-primary mb-2"></i>
                          <h6 className="fw-bold">
                            {person.firstName} {person.lastName}
                          </h6>
                          <p className="text-muted mb-2">
                            <i className="fas fa-phone"></i> {person.phone}
                          </p>
                          <p className="text-muted mb-2">
                            <i className="fas fa-motorcycle"></i> {person.vehicleType}
                          </p>
                          <span
                            className={`badge ${
                              person.isAvailable ? 'bg-success' : 'bg-secondary'
                            }`}
                          >
                            {person.isAvailable ? 'Disponible' : 'Occupé'}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Back to Dashboard */}
          <div className="text-center mt-4">
            <Link to={authService.getDefaultRoute()} className="btn btn-outline-light">
              <i className="fas fa-arrow-left"></i> Retour au Dashboard
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}

export default DeliveriesPage;