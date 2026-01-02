import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import AppNavbar from '../Navbar/AppNavbar';
import { ordersAPI, deliveryPersonsAPI, deliveriesAPI } from '../../services/api';

function AssignDeliveryPage() {
  const [orders, setOrders] = useState([]);
  const [deliveryPersons, setDeliveryPersons] = useState([]);
  const [deliveries, setDeliveries] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [selectedPerson, setSelectedPerson] = useState('');
  const [alert, setAlert] = useState({ show: false, message: '', type: '' });
  const [filter, setFilter] = useState('UNASSIGNED'); // UNASSIGNED, ASSIGNED, ALL

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [ordersRes, personsRes, deliveriesRes] = await Promise.all([
        ordersAPI.getAll(),
        deliveryPersonsAPI.getAll(),
        deliveriesAPI.getAll()
      ]);

      setOrders(ordersRes.data);
      setDeliveryPersons(personsRes.data);
      setDeliveries(deliveriesRes.data);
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

  const isOrderAssigned = (orderId) => {
    return deliveries.some(d => d.orderId === orderId);
  };

  const getDeliveryForOrder = (orderId) => {
    return deliveries.find(d => d.orderId === orderId);
  };

  const getFilteredOrders = () => {
    switch (filter) {
      case 'UNASSIGNED':
        return orders.filter(o => 
          !isOrderAssigned(o.id) && 
          (o.status === 'CONFIRMED' || o.status === 'PENDING')
        );
      case 'ASSIGNED':
        return orders.filter(o => isOrderAssigned(o.id));
      case 'ALL':
      default:
        return orders;
    }
  };

  const handleOpenModal = (order) => {
    setSelectedOrder(order);
    setSelectedPerson('');
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setSelectedOrder(null);
    setSelectedPerson('');
  };

  const handleAssign = async () => {
    if (!selectedPerson) {
      showAlert('Veuillez sélectionner un livreur', 'warning');
      return;
    }

    setLoading(true);
    try {
      await deliveriesAPI.assignDelivery(selectedOrder.id, parseInt(selectedPerson));
      
      // Mettre à jour le statut de la commande en IN_DELIVERY
      await ordersAPI.updateStatus(selectedOrder.id, 'IN_DELIVERY');
      
      showAlert('Livraison assignée avec succès!', 'success');
      handleCloseModal();
      loadData();
    } catch (error) {
      console.error('Erreur:', error);
      showAlert(
        error.response?.data?.message || 'Erreur lors de l\'assignation',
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
      PENDING: 'En attente',
      CONFIRMED: 'Confirmée',
      IN_DELIVERY: 'En livraison',
      DELIVERED: 'Livrée',
      CANCELLED: 'Annulée'
    };
    return statusMap[status] || status;
  };

  const getPersonName = (personId) => {
    const person = deliveryPersons.find(p => p.id === personId);
    return person ? `${person.firstName} ${person.lastName}` : `#${personId}`;
  };

  const filteredOrders = getFilteredOrders();
  const availablePersons = deliveryPersons.filter(p => p.isAvailable);

  return (
    <>
      <AppNavbar title="Assignation des Livraisons" gradient="gradient-blue" />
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
            <div className="col-md-3">
              <div className="stats-card">
                <i className="fas fa-clock fa-3x text-warning mb-3"></i>
                <h2 className="fw-bold">
                  {orders.filter(o => !isOrderAssigned(o.id) && 
                    (o.status === 'CONFIRMED' || o.status === 'PENDING')).length}
                </h2>
                <p className="text-muted">À Assigner</p>
              </div>
            </div>
            <div className="col-md-3">
              <div className="stats-card">
                <i className="fas fa-truck fa-3x text-primary mb-3"></i>
                <h2 className="fw-bold">
                  {deliveries.filter(d => 
                    d.status === 'ASSIGNED' || d.status === 'IN_PROGRESS'
                  ).length}
                </h2>
                <p className="text-muted">En Cours</p>
              </div>
            </div>
            <div className="col-md-3">
              <div className="stats-card">
                <i className="fas fa-check-circle fa-3x text-success mb-3"></i>
                <h2 className="fw-bold">
                  {deliveries.filter(d => d.status === 'COMPLETED').length}
                </h2>
                <p className="text-muted">Terminées</p>
              </div>
            </div>
            <div className="col-md-3">
              <div className="stats-card">
                <i className="fas fa-user-check fa-3x text-info mb-3"></i>
                <h2 className="fw-bold">{availablePersons.length}</h2>
                <p className="text-muted">Livreurs Dispo</p>
              </div>
            </div>
          </div>

          {/* Header */}
          <div className="card mb-4">
            <div className="card-body">
              <div className="row align-items-center">
                <div className="col-md-8">
                  <h4 className="mb-0">
                    <i className="fas fa-tasks text-primary"></i> Assignation des Livraisons
                  </h4>
                  <small className="text-muted">
                    Assignez les commandes confirmées aux livreurs disponibles
                  </small>
                </div>
                <div className="col-md-4 text-end">
                  <button className="btn btn-outline-secondary" onClick={loadData}>
                    <i className="fas fa-sync-alt"></i> Actualiser
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Filters */}
          <div className="card mb-4">
            <div className="card-body">
              <div className="btn-group" role="group">
                <button
                  className={`btn ${filter === 'UNASSIGNED' ? 'btn-warning' : 'btn-outline-warning'}`}
                  onClick={() => setFilter('UNASSIGNED')}
                >
                  <i className="fas fa-clock"></i> À Assigner (
                  {orders.filter(o => !isOrderAssigned(o.id) && 
                    (o.status === 'CONFIRMED' || o.status === 'PENDING')).length})
                </button>
                <button
                  className={`btn ${filter === 'ASSIGNED' ? 'btn-info' : 'btn-outline-info'}`}
                  onClick={() => setFilter('ASSIGNED')}
                >
                  <i className="fas fa-truck"></i> Assignées (
                  {orders.filter(o => isOrderAssigned(o.id)).length})
                </button>
                <button
                  className={`btn ${filter === 'ALL' ? 'btn-secondary' : 'btn-outline-secondary'}`}
                  onClick={() => setFilter('ALL')}
                >
                  <i className="fas fa-list"></i> Toutes ({orders.length})
                </button>
              </div>
            </div>
          </div>

          {/* Available Delivery Persons */}
          {availablePersons.length > 0 && (
            <div className="card mb-4">
              <div className="card-header bg-success text-white">
                <h5 className="mb-0">
                  <i className="fas fa-user-check"></i> Livreurs Disponibles ({availablePersons.length})
                </h5>
              </div>
              <div className="card-body">
                <div className="row">
                  {availablePersons.map((person) => (
                    <div key={person.id} className="col-md-3 mb-2">
                      <div className="alert alert-success mb-0">
                        <i className="fas fa-user-circle"></i>{' '}
                        <strong>{person.firstName} {person.lastName}</strong>
                        <br />
                        <small>
                          <i className="fas fa-motorcycle"></i> {person.vehicleType}
                        </small>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Warning if no available persons */}
          {availablePersons.length === 0 && (
            <div className="alert alert-warning">
              <i className="fas fa-exclamation-triangle"></i>{' '}
              <strong>Attention :</strong> Aucun livreur n'est actuellement disponible.
              <Link to="/delivery-persons" className="ms-2">
                Gérer les livreurs
              </Link>
            </div>
          )}

          {/* Orders Table */}
          <div className="card">
            <div className="card-header gradient-blue card-header-gradient">
              <h5 className="mb-0">
                <i className="fas fa-shopping-cart"></i> Commandes ({filteredOrders.length})
              </h5>
            </div>
            <div className="card-body p-0">
              <div className="table-responsive">
                <table className="table table-hover mb-0">
                  <thead className="table-light">
                    <tr>
                      <th><i className="fas fa-hashtag me-2"></i>ID</th>
                      <th><i className="fas fa-user-tag me-2"></i>Client</th>
                      <th><i className="fas fa-align-left me-2"></i>Description</th>
                      <th><i className="fas fa-money-bill-wave me-2"></i>Montant</th>
                      <th><i className="fas fa-info-circle me-2"></i>Statut</th>
                      <th><i className="fas fa-map-marker-alt me-2"></i>Adresse</th>
                      <th><i className="fas fa-calendar-alt me-2"></i>Date</th>
                      <th><i className="fas fa-truck me-2"></i>Livraison</th>
                      <th className="text-center"><i className="fas fa-cog me-2"></i>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredOrders.length === 0 ? (
                      <tr>
                        <td colSpan="9" className="text-center py-5">
                          <i className="fas fa-inbox fa-3x text-muted mb-3 d-block"></i>
                          <p className="text-muted">
                            {filter === 'UNASSIGNED' 
                              ? 'Aucune commande à assigner' 
                              : 'Aucune commande trouvée'}
                          </p>
                        </td>
                      </tr>
                    ) : (
                      filteredOrders.map((order) => {
                        const delivery = getDeliveryForOrder(order.id);
                        const isAssigned = !!delivery;

                        return (
                          <tr key={order.id}>
                            <td>
                              <strong>#{order.id}</strong>
                            </td>
                            <td>
                              <span className="badge bg-secondary">
                                Client {order.clientId}
                              </span>
                            </td>
                            <td>
                              <small>{order.description}</small>
                            </td>
                            <td>
                              <strong>{order.totalAmount.toFixed(2)} MAD</strong>
                            </td>
                            <td>
                              <span className={`status-badge status-${order.status}`}>
                                {formatStatus(order.status)}
                              </span>
                            </td>
                            <td>
                              <small>
                                <i className="fas fa-map-marker-alt text-danger"></i>{' '}
                                {order.deliveryAddress.substring(0, 30)}...
                              </small>
                            </td>
                            <td>
                              <small className="text-muted">
                                {formatDate(order.orderDate)}
                              </small>
                            </td>
                            <td>
                              {isAssigned ? (
                                <div>
                                  <span className="badge bg-info">
                                    <i className="fas fa-user"></i>{' '}
                                    {getPersonName(delivery.deliveryPersonId)}
                                  </span>
                                  <br />
                                  <small className={`status-badge status-${delivery.status}`}>
                                    {delivery.status}
                                  </small>
                                </div>
                              ) : (
                                <span className="badge bg-warning text-dark">
                                  Non assignée
                                </span>
                              )}
                            </td>
                            <td className="text-center">
                              {!isAssigned && 
                               (order.status === 'CONFIRMED' || order.status === 'PENDING') ? (
                                <button
                                  className="btn btn-sm btn-primary"
                                  onClick={() => handleOpenModal(order)}
                                  disabled={availablePersons.length === 0}
                                >
                                  <i className="fas fa-user-plus"></i> Assigner
                                </button>
                              ) : isAssigned ? (
                                <button className="btn btn-sm btn-outline-secondary" disabled>
                                  <i className="fas fa-check"></i> Assignée
                                </button>
                              ) : (
                                <small className="text-muted">-</small>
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

          {/* Back Links */}
          <div className="text-center mt-4">
            <Link to="/deliveries" className="btn btn-outline-light me-2">
              <i className="fas fa-truck"></i> Voir les Livraisons
            </Link>
            <Link to="/delivery-persons" className="btn btn-outline-light me-2">
              <i className="fas fa-users"></i> Gérer les Livreurs
            </Link>
            <Link to="/admin-dashboard" className="btn btn-outline-light">
              <i className="fas fa-arrow-left"></i> Dashboard
            </Link>
          </div>
        </div>
      </div>

      {/* Assignment Modal */}
      {showModal && selectedOrder && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-lg">
            <div className="modal-content">
              <div className="modal-header gradient-blue text-white">
                <h5 className="modal-title">
                  <i className="fas fa-user-plus"></i> Assigner une Livraison
                </h5>
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  onClick={handleCloseModal}
                ></button>
              </div>
              <div className="modal-body">
                {/* Order Details */}
                <div className="card mb-3">
                  <div className="card-header bg-light">
                    <h6 className="mb-0">
                      <i className="fas fa-shopping-cart"></i> Détails de la Commande
                    </h6>
                  </div>
                  <div className="card-body">
                    <div className="row">
                      <div className="col-md-6">
                        <p>
                          <strong>ID :</strong> #{selectedOrder.id}
                        </p>
                        <p>
                          <strong>Client :</strong> Client {selectedOrder.clientId}
                        </p>
                        <p>
                          <strong>Montant :</strong> {selectedOrder.totalAmount.toFixed(2)} MAD
                        </p>
                      </div>
                      <div className="col-md-6">
                        <p>
                          <strong>Description :</strong><br />
                          {selectedOrder.description}
                        </p>
                        <p>
                          <strong>Adresse :</strong><br />
                          <i className="fas fa-map-marker-alt text-danger"></i>{' '}
                          {selectedOrder.deliveryAddress}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Select Delivery Person */}
                <div className="mb-3">
                  <label className="form-label">
                    <i className="fas fa-user"></i> Sélectionner un Livreur *
                  </label>
                  {availablePersons.length === 0 ? (
                    <div className="alert alert-warning">
                      <i className="fas fa-exclamation-triangle"></i>{' '}
                      Aucun livreur disponible pour le moment.
                    </div>
                  ) : (
                    <select
                      className="form-select"
                      value={selectedPerson}
                      onChange={(e) => setSelectedPerson(e.target.value)}
                      required
                    >
                      <option value="">-- Choisir un livreur --</option>
                      {availablePersons.map((person) => (
                        <option key={person.id} value={person.id}>
                          {person.firstName} {person.lastName} - {person.vehicleType} - {person.phone}
                        </option>
                      ))}
                    </select>
                  )}
                </div>

                {selectedPerson && (
                  <div className="alert alert-info">
                    <i className="fas fa-info-circle"></i>{' '}
                    <strong>Info :</strong> Le livreur sélectionné sera marqué comme "Occupé" 
                    et la commande passera en statut "En livraison".
                  </div>
                )}
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={handleCloseModal}
                >
                  <i className="fas fa-times"></i> Annuler
                </button>
                <button
                  type="button"
                  className="btn btn-primary gradient-blue"
                  onClick={handleAssign}
                  disabled={!selectedPerson || loading}
                >
                  <i className="fas fa-check"></i> Confirmer l'assignation
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default AssignDeliveryPage;