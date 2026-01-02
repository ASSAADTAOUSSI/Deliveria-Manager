import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import AppNavbar from '../Navbar/AppNavbar';
import authService from '../../services/authService';
import { deliveriesAPI, ordersAPI } from '../../services/api';

function MyDeliveriesPage() {
  const [deliveries, setDeliveries] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [selectedDelivery, setSelectedDelivery] = useState(null);
  const [newStatus, setNewStatus] = useState('');
  const [alert, setAlert] = useState({ show: false, message: '', type: '' });

  const currentUser = authService.getCurrentUser();
  const deliveryPersonId = currentUser?.deliveryPersonId;

  useEffect(() => {
    if (deliveryPersonId) {
      loadMyDeliveries();
    }
  }, [deliveryPersonId]);

  const loadMyDeliveries = async () => {
    setLoading(true);
    try {
      const deliveriesRes = await deliveriesAPI.getByPerson(deliveryPersonId);
      const deliveriesData = deliveriesRes.data;
      setDeliveries(deliveriesData);

      // Charger les détails des commandes
      if (deliveriesData.length > 0) {
        const orderPromises = deliveriesData.map(d => ordersAPI.getById(d.orderId));
        const ordersData = await Promise.all(orderPromises);
        setOrders(ordersData.map(res => res.data));
      }

      showAlert('Livraisons chargées avec succès!', 'success');
    } catch (error) {
      console.error('Erreur:', error);
      showAlert('Erreur lors du chargement des livraisons', 'danger');
    } finally {
      setLoading(false);
    }
  };

  const showAlert = (message, type) => {
    setAlert({ show: true, message, type });
    setTimeout(() => setAlert({ show: false, message: '', type: '' }), 5000);
  };

  const getOrderDetails = (orderId) => {
    return orders.find(o => o.id === orderId);
  };

  const handleOpenModal = (delivery) => {
    setSelectedDelivery(delivery);
    setNewStatus(delivery.status);
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setSelectedDelivery(null);
    setNewStatus('');
  };

  // CORRECTION : Fonction séparée pour la mise à jour rapide
  const handleQuickUpdate = async (delivery, status) => {
    setLoading(true);
    try {
      // Mettre à jour le statut de la livraison
      await deliveriesAPI.updateStatus(delivery.id, status);

      showAlert('Statut mis à jour avec succès!', 'success');
      loadMyDeliveries();
    } catch (error) {
      console.error('Erreur:', error);
      showAlert(
        error.response?.data?.message || 'Erreur lors de la mise à jour',
        'danger'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async () => {
    if (!newStatus || !selectedDelivery) {
      showAlert('Veuillez sélectionner un statut', 'warning');
      return;
    }

    setLoading(true);
    try {
      // Mettre à jour le statut de la livraison
      await deliveriesAPI.updateStatus(selectedDelivery.id, newStatus);

      // Si livraison terminée, mettre à jour la commande en DELIVERED
      if (newStatus === 'COMPLETED') {
        await ordersAPI.updateStatus(selectedDelivery.orderId, 'DELIVERED');
        showAlert('✅ Livraison terminée ! Vous êtes maintenant disponible pour de nouvelles livraisons.', 'success');
      } else if (newStatus === 'FAILED') {
        await ordersAPI.updateStatus(selectedDelivery.orderId, 'CANCELLED');
        showAlert('Livraison marquée comme échouée. Vous êtes maintenant disponible.', 'warning');
      } else {
        showAlert('Statut mis à jour avec succès!', 'success');
      }

      handleCloseModal();
      loadMyDeliveries();
    } catch (error) {
      console.error('Erreur:', error);
      showAlert(
        error.response?.data?.message || 'Erreur lors de la mise à jour',
        'danger'
      );
    } finally {
      setLoading(false);
    }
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
      FAILED: 'Échouée'
    };
    return statusMap[status] || status;
  };

  const getStatusBadgeClass = (status) => {
    const classMap = {
      ASSIGNED: 'bg-warning',
      IN_PROGRESS: 'bg-primary',
      COMPLETED: 'bg-success',
      FAILED: 'bg-danger'
    };
    return classMap[status] || 'bg-secondary';
  };

  const activeDeliveries = deliveries.filter(d => 
    d.status === 'ASSIGNED' || d.status === 'IN_PROGRESS'
  );
  const completedDeliveries = deliveries.filter(d => d.status === 'COMPLETED');
  const failedDeliveries = deliveries.filter(d => d.status === 'FAILED');

  if (!deliveryPersonId) {
    return (
      <>
        <AppNavbar title="Mes Livraisons" gradient="gradient-blue" />
        <div className="page-container gradient-blue">
          <div className="container">
            <div className="alert alert-danger">
              <i className="fas fa-exclamation-triangle"></i>{' '}
              Erreur : Impossible de charger l'ID du livreur.
            </div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <AppNavbar title="Mes Livraisons" gradient="gradient-blue" />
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
                <i className="fas fa-clock fa-3x text-warning mb-3"></i>
                <h2 className="fw-bold">{activeDeliveries.length}</h2>
                <p className="text-muted">Livraisons Actives</p>
              </div>
            </div>
            <div className="col-md-4">
              <div className="stats-card">
                <i className="fas fa-check-circle fa-3x text-success mb-3"></i>
                <h2 className="fw-bold">{completedDeliveries.length}</h2>
                <p className="text-muted">Terminées</p>
              </div>
            </div>
            <div className="col-md-4">
              <div className="stats-card">
                <i className="fas fa-times-circle fa-3x text-danger mb-3"></i>
                <h2 className="fw-bold">{failedDeliveries.length}</h2>
                <p className="text-muted">Échouées</p>
              </div>
            </div>
          </div>

          {/* Active Deliveries */}
          {activeDeliveries.length > 0 && (
            <div className="card mb-4">
              <div className="card-header bg-warning text-dark">
                <h5 className="mb-0">
                  <i className="fas fa-truck"></i> Livraisons Actives ({activeDeliveries.length})
                </h5>
              </div>
              <div className="card-body">
                <div className="row">
                  {activeDeliveries.map((delivery) => {
                    const order = getOrderDetails(delivery.orderId);
                    return (
                      <div key={delivery.id} className="col-md-6 mb-3">
                        <div className="card h-100 border-warning">
                          <div className="card-body">
                            <div className="d-flex justify-content-between align-items-start mb-3">
                              <h5 className="card-title mb-0">
                                <i className="fas fa-shopping-cart text-primary"></i> Commande #{delivery.orderId}
                              </h5>
                              <span className={`badge ${getStatusBadgeClass(delivery.status)}`}>
                                {formatStatus(delivery.status)}
                              </span>
                            </div>

                            {order && (
                              <>
                                <p className="mb-2">
                                  <strong>Description :</strong><br />
                                  {order.description}
                                </p>
                                <p className="mb-2">
                                  <strong>Montant :</strong> {order.totalAmount.toFixed(2)} MAD
                                </p>
                                <p className="mb-2">
                                  <strong>Adresse de livraison :</strong><br />
                                  <i className="fas fa-map-marker-alt text-danger"></i> {order.deliveryAddress}
                                </p>
                                <p className="mb-3">
                                  <small className="text-muted">
                                    <i className="fas fa-clock"></i> Assignée le : {formatDate(delivery.assignedAt)}
                                  </small>
                                </p>
                              </>
                            )}

                            <div className="d-grid gap-2">
                              {delivery.status === 'ASSIGNED' && (
                                <button
                                  className="btn btn-primary"
                                  onClick={() => handleQuickUpdate(delivery, 'IN_PROGRESS')}
                                  disabled={loading}
                                >
                                  <i className="fas fa-play"></i> Commencer la livraison
                                </button>
                              )}
                              <button
                                className="btn btn-success"
                                onClick={() => handleOpenModal(delivery)}
                                disabled={loading}
                              >
                                <i className="fas fa-check"></i> Mettre à jour le statut
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* All Deliveries Table */}
          <div className="card">
            <div className="card-header gradient-blue card-header-gradient">
              <h5 className="mb-0">
                <i className="fas fa-list"></i> Historique Complet ({deliveries.length})
              </h5>
            </div>
            <div className="card-body p-0">
              <div className="table-responsive">
                <table className="table table-hover mb-0">
                  <thead className="table-light">
                    <tr>
                      <th><i className="fas fa-hashtag me-2"></i>ID</th>
                      <th><i className="fas fa-shopping-cart me-2"></i>Commande</th>
                      <th><i className="fas fa-money-bill-wave me-2"></i>Montant</th>
                      <th><i className="fas fa-map-marker-alt me-2"></i>Adresse</th>
                      <th><i className="fas fa-info-circle me-2"></i>Statut</th>
                      <th><i className="fas fa-calendar-check me-2"></i>Assignée le</th>
                      <th><i className="fas fa-calendar-times me-2"></i>Terminée le</th>
                      <th><i className="fas fa-cog me-2"></i>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {deliveries.length === 0 ? (
                      <tr>
                        <td colSpan="8" className="text-center py-5">
                          <i className="fas fa-inbox fa-3x text-muted mb-3 d-block"></i>
                          <p className="text-muted">Aucune livraison pour le moment</p>
                        </td>
                      </tr>
                    ) : (
                      deliveries.map((delivery) => {
                        const order = getOrderDetails(delivery.orderId);
                        return (
                          <tr key={delivery.id}>
                            <td><strong>#{delivery.id}</strong></td>
                            <td>
                              <span className="badge bg-secondary">#{delivery.orderId}</span>
                            </td>
                            <td>
                              {order && <strong>{order.totalAmount.toFixed(2)} MAD</strong>}
                            </td>
                            <td>
                              {order && (
                                <small>
                                  <i className="fas fa-map-marker-alt text-danger"></i>{' '}
                                  {order.deliveryAddress.substring(0, 30)}...
                                </small>
                              )}
                            </td>
                            <td>
                              <span className={`badge ${getStatusBadgeClass(delivery.status)}`}>
                                {formatStatus(delivery.status)}
                              </span>
                            </td>
                            <td>
                              <small className="text-muted">
                                {formatDate(delivery.assignedAt)}
                              </small>
                            </td>
                            <td>
                              <small className="text-muted">
                                {formatDate(delivery.completedAt)}
                              </small>
                            </td>
                            <td>
                              {(delivery.status === 'ASSIGNED' || delivery.status === 'IN_PROGRESS') && (
                                <button
                                  className="btn btn-sm btn-success"
                                  onClick={() => handleOpenModal(delivery)}
                                  disabled={loading}
                                >
                                  <i className="fas fa-edit"></i> Modifier
                                </button>
                              )}
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Back Link */}
          <div className="text-center mt-4">
            <Link to="/delivery-dashboard" className="btn btn-outline-light">
              <i className="fas fa-arrow-left"></i> Retour au Dashboard
            </Link>
          </div>
        </div>
      </div>

      {/* Update Status Modal */}
      {showModal && selectedDelivery && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header gradient-blue text-white">
                <h5 className="modal-title">
                  <i className="fas fa-edit"></i> Mettre à jour le statut
                </h5>
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  onClick={handleCloseModal}
                ></button>
              </div>
              <div className="modal-body">
                <p>
                  <strong>Livraison :</strong> #{selectedDelivery.id}
                  <br />
                  <strong>Commande :</strong> #{selectedDelivery.orderId}
                  <br />
                  <strong>Statut actuel :</strong>{' '}
                  <span className={`badge ${getStatusBadgeClass(selectedDelivery.status)}`}>
                    {formatStatus(selectedDelivery.status)}
                  </span>
                </p>

                <div className="mb-3">
                  <label className="form-label">Nouveau statut *</label>
                  <select
                    className="form-select"
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value)}
                  >
                    <option value="ASSIGNED">Assignée</option>
                    <option value="IN_PROGRESS">En cours</option>
                    <option value="COMPLETED">✅ Terminée (Livrée)</option>
                    <option value="FAILED">❌ Échouée</option>
                  </select>
                </div>

                {newStatus === 'COMPLETED' && (
                  <div className="alert alert-success">
                    <i className="fas fa-check-circle"></i>{' '}
                    <strong>Attention :</strong> En marquant cette livraison comme terminée :
                    <ul className="mb-0 mt-2">
                      <li>La commande sera marquée comme "Livrée"</li>
                      <li>Vous redeviendrez automatiquement disponible</li>
                      <li>Vous pourrez recevoir de nouvelles livraisons</li>
                    </ul>
                  </div>
                )}

                {newStatus === 'FAILED' && (
                  <div className="alert alert-warning">
                    <i className="fas fa-exclamation-triangle"></i>{' '}
                    <strong>Attention :</strong> En marquant cette livraison comme échouée :
                    <ul className="mb-0 mt-2">
                      <li>La commande sera marquée comme "Annulée"</li>
                      <li>Vous redeviendrez automatiquement disponible</li>
                    </ul>
                  </div>
                )}
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={handleCloseModal}
                  disabled={loading}
                >
                  <i className="fas fa-times"></i> Annuler
                </button>
                <button
                  type="button"
                  className="btn btn-primary gradient-blue"
                  onClick={handleUpdateStatus}
                  disabled={loading}
                >
                  <i className="fas fa-check"></i> Confirmer
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default MyDeliveriesPage;