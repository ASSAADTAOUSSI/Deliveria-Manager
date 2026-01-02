import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import AppNavbar from '../Navbar/AppNavbar';
import authService from '../../services/authService';
import { ordersAPI } from '../../services/api';

function OrdersPage() {
  const user = authService.getCurrentUser();
  const [orders, setOrders] = useState([]);
  const [filteredOrders, setFilteredOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [currentOrder, setCurrentOrder] = useState({
    id: null,
    clientId: user.role === 'CLIENT' ? user.clientId : '',
    description: '',
    totalAmount: '',
    deliveryAddress: ''
  });
  const [statusUpdate, setStatusUpdate] = useState({
    orderId: null,
    newStatus: ''
  });
  const [alert, setAlert] = useState({ show: false, message: '', type: '' });
  const [filterStatus, setFilterStatus] = useState('ALL');

  useEffect(() => {
    loadOrders();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [filterStatus, orders]);

  const loadOrders = async () => {
    setLoading(true);
    try {
      const response = await ordersAPI.getAll();
      let ordersData = response.data;

      // Filtrage par rôle
      if (user.role === 'CLIENT') {
        ordersData = ordersData.filter(o => o.clientId === user.clientId);
      } else if (user.role === 'DELIVERY_PERSON') {
        ordersData = ordersData.filter(o =>
          o.status === 'IN_DELIVERY' || o.status === 'CONFIRMED'
        );
      }

      setOrders(ordersData);
      showAlert('Commandes chargées avec succès!', 'success');
    } catch (error) {
      console.error('Erreur:', error);
      showAlert('Erreur lors du chargement des commandes', 'danger');
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    if (filterStatus === 'ALL') {
      setFilteredOrders(orders);
    } else {
      setFilteredOrders(orders.filter(o => o.status === filterStatus));
    }
  };

  const showAlert = (message, type) => {
    setAlert({ show: true, message, type });
    setTimeout(() => setAlert({ show: false, message: '', type: '' }), 5000);
  };

  const handleOpenModal = () => {
    setCurrentOrder({
      id: null,
      clientId: user.role === 'CLIENT' ? user.clientId : '',
      description: '',
      totalAmount: '',
      deliveryAddress: ''
    });
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setCurrentOrder(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await ordersAPI.create({
        ...currentOrder,
        clientId: parseInt(currentOrder.clientId),
        totalAmount: parseFloat(currentOrder.totalAmount)
      });
      showAlert('Commande créée avec succès!', 'success');
      handleCloseModal();
      loadOrders();
    } catch (error) {
      console.error('Erreur:', error);
      showAlert(
        error.response?.data?.message || 'Erreur lors de la création',
        'danger'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleOpenStatusModal = (order) => {
    setStatusUpdate({
      orderId: order.id,
      newStatus: order.status
    });
    setShowStatusModal(true);
  };

  const handleUpdateStatus = async () => {
    setLoading(true);
    try {
      await ordersAPI.updateStatus(statusUpdate.orderId, statusUpdate.newStatus);
      showAlert('Statut mis à jour avec succès!', 'success');
      setShowStatusModal(false);
      loadOrders();
    } catch (error) {
      console.error('Erreur:', error);
      showAlert('Erreur lors de la mise à jour du statut', 'danger');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer cette commande ?')) {
      return;
    }

    setLoading(true);
    try {
      await ordersAPI.delete(id);
      showAlert('Commande supprimée avec succès!', 'success');
      loadOrders();
    } catch (error) {
      console.error('Erreur:', error);
      showAlert('Erreur lors de la suppression', 'danger');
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

  const getPageTitle = () => {
    if (user.role === 'CLIENT') return 'Mes Commandes';
    if (user.role === 'DELIVERY_PERSON') return 'Commandes en Livraison';
    return 'Gestion des Commandes';
  };

  const canEdit = () => user.role === 'ADMIN';
  const canCreate = () => user.role === 'ADMIN' || user.role === 'CLIENT';

  return (
    <>
      <AppNavbar title={getPageTitle()} gradient="gradient-pink" />
      <div className="page-container gradient-pink">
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

          {/* Header Actions */}
          {canCreate() && (
            <div className="card mb-4">
              <div className="card-body">
                <div className="row align-items-center">
                  <div className="col-md-6">
                    <h4 className="mb-0">
                      <i className="fas fa-shopping-cart text-warning"></i> {getPageTitle()}
                    </h4>
                    <small className="text-muted">Total: {orders.length} commandes</small>
                  </div>
                  <div className="col-md-6 text-end">
                    <button
                      className="btn btn-primary gradient-pink me-2"
                      onClick={handleOpenModal}
                    >
                      <i className="fas fa-plus"></i> Nouvelle Commande
                    </button>
                    <button className="btn btn-outline-secondary" onClick={loadOrders}>
                      <i className="fas fa-sync-alt"></i> Actualiser
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Filters */}
          <div className="card mb-4">
            <div className="card-body">
              <div className="btn-group" role="group">
                <button
                  className={`btn ${filterStatus === 'ALL' ? 'btn-secondary' : 'btn-outline-secondary'}`}
                  onClick={() => setFilterStatus('ALL')}
                >
                  <i className="fas fa-list me-1"></i>Toutes
                </button>
                <button
                  className={`btn ${filterStatus === 'PENDING' ? 'btn-warning' : 'btn-outline-warning'}`}
                  onClick={() => setFilterStatus('PENDING')}
                >
                  <i className="fas fa-clock me-1"></i>En attente
                </button>
                <button
                  className={`btn ${filterStatus === 'CONFIRMED' ? 'btn-info' : 'btn-outline-info'}`}
                  onClick={() => setFilterStatus('CONFIRMED')}
                >
                  <i className="fas fa-check-circle me-1"></i>Confirmées
                </button>
                <button
                  className={`btn ${filterStatus === 'IN_DELIVERY' ? 'btn-primary' : 'btn-outline-primary'}`}
                  onClick={() => setFilterStatus('IN_DELIVERY')}
                >
                  <i className="fas fa-truck me-1"></i>En livraison
                </button>
                <button
                  className={`btn ${filterStatus === 'DELIVERED' ? 'btn-success' : 'btn-outline-success'}`}
                  onClick={() => setFilterStatus('DELIVERED')}
                >
                  <i className="fas fa-check-double me-1"></i>Livrées
                </button>
                <button
                  className={`btn ${filterStatus === 'CANCELLED' ? 'btn-danger' : 'btn-outline-danger'}`}
                  onClick={() => setFilterStatus('CANCELLED')}
                >
                  <i className="fas fa-times-circle me-1"></i>Annulées
                </button>
              </div>
            </div>
          </div>

          {/* Table */}
          <div className="card">
            <div className="card-header gradient-pink card-header-gradient">
              <h5 className="mb-0">
                <i className="fas fa-list"></i> Liste des Commandes
                <span className="badge bg-light text-dark ms-2">
                  {filteredOrders.length} commande(s)
                </span>
              </h5>
            </div>
            <div className="card-body p-0">
              <div className="table-responsive">
                <table className="table table-hover mb-0">
                  <thead className="table-light">
                    <tr>
                      <th><i className="fas fa-hashtag me-2"></i>ID</th>
                      <th><i className="fas fa-user-tag me-2"></i>Client ID</th>
                      <th><i className="fas fa-align-left me-2"></i>Description</th>
                      <th><i className="fas fa-money-bill-wave me-2"></i>Montant</th>
                      <th><i className="fas fa-info-circle me-2"></i>Statut</th>
                      <th><i className="fas fa-map-marker-alt me-2"></i>Adresse</th>
                      <th><i className="fas fa-calendar-alt me-2"></i>Date</th>
                      {(canEdit() || user.role === 'CLIENT') && <th className="text-center"><i className="fas fa-cog me-2"></i>Actions</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {filteredOrders.length === 0 ? (
                      <tr>
                        <td colSpan="8" className="text-center py-5">
                          <i className="fas fa-inbox fa-3x text-muted mb-3 d-block"></i>
                          <p className="text-muted">Aucune commande trouvée</p>
                        </td>
                      </tr>
                    ) : (
                      filteredOrders.map((order) => (
                        <tr key={order.id}>
                          <td>
                            <strong>#{order.id}</strong>
                          </td>
                          <td>
                            <span className="badge bg-secondary">
                              <i className="fas fa-user-circle me-1"></i>Client {order.clientId}
                            </span>
                          </td>
                          <td>
                            <i className="fas fa-box-open text-primary me-2"></i>
                            {order.description}
                          </td>
                          <td>
                            <strong className="text-success">
                              <i className="fas fa-money-bill-wave me-1"></i>
                              {order.totalAmount.toFixed(2)} MAD
                            </strong>
                          </td>
                          <td>
                            <span className={`status-badge status-${order.status}`}>
                              {formatStatus(order.status)}
                            </span>
                          </td>
                          <td>
                            <i className="fas fa-map-marker-alt text-danger me-1"></i>
                            <small>{order.deliveryAddress}</small>
                          </td>
                          <td>
                            <i className="fas fa-clock text-muted me-1"></i>
                            <small className="text-muted">{formatDate(order.orderDate)}</small>
                          </td>
                          {(canEdit() || user.role === 'CLIENT') && (
                            <td className="text-center">
                              {canEdit() && (
                                <>
                                  <button
                                    className="btn btn-sm btn-info me-1"
                                    onClick={() => handleOpenStatusModal(order)}
                                    title="Changer le statut"
                                  >
                                    <i className="fas fa-edit"></i>
                                  </button>
                                  <button
                                    className="btn btn-sm btn-danger"
                                    onClick={() => handleDelete(order.id)}
                                    title="Supprimer"
                                  >
                                    <i className="fas fa-trash"></i>
                                  </button>
                                </>
                              )}
                              {!canEdit() && <small className="text-muted">-</small>}
                            </td>
                          )}
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Back to Dashboard */}
          <div className="text-center mt-4">
            <Link to={authService.getDefaultRoute()} className="btn btn-outline-light">
              <i className="fas fa-arrow-left"></i> Retour au Dashboard
            </Link>
          </div>
        </div>
      </div>

      {/* Create Modal */}
      {showModal && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-lg">
            <div className="modal-content">
              <div className="modal-header gradient-pink text-white">
                <h5 className="modal-title">
                  <i className="fas fa-plus-circle"></i> Nouvelle Commande
                </h5>
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  onClick={handleCloseModal}
                ></button>
              </div>
              <form onSubmit={handleSubmit}>
                <div className="modal-body">
                  <div className="row">
                    <div className="col-md-6 mb-3">
                      <label className="form-label">ID Client *</label>
                      <input
                        type="number"
                        className="form-control"
                        name="clientId"
                        value={currentOrder.clientId}
                        onChange={handleInputChange}
                        placeholder="Ex: 1"
                        min="1"
                        required
                        disabled={user.role === 'CLIENT'}
                      />
                      <small className="text-muted">
                        L'ID du client qui passe la commande
                      </small>
                    </div>
                    <div className="col-md-6 mb-3">
                      <label className="form-label">Montant Total (MAD) *</label>
                      <input
                        type="number"
                        className="form-control"
                        name="totalAmount"
                        value={currentOrder.totalAmount}
                        onChange={handleInputChange}
                        placeholder="Ex: 150.00"
                        min="1"
                        step="0.01"
                        required
                      />
                    </div>
                  </div>

                  <div className="mb-3">
                    <label className="form-label">Description *</label>
                    <textarea
                      className="form-control"
                      name="description"
                      value={currentOrder.description}
                      onChange={handleInputChange}
                      rows="3"
                      placeholder="Ex: 2 Pizzas Margherita + 2 Coca-Cola"
                      minLength="10"
                      maxLength="500"
                      required
                    ></textarea>
                  </div>

                  <div className="mb-3">
                    <label className="form-label">Adresse de Livraison *</label>
                    <textarea
                      className="form-control"
                      name="deliveryAddress"
                      value={currentOrder.deliveryAddress}
                      onChange={handleInputChange}
                      rows="2"
                      placeholder="Ex: 15 Avenue Mohammed V, Rabat"
                      minLength="10"
                      maxLength="200"
                      required
                    ></textarea>
                  </div>
                </div>
                <div className="modal-footer">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={handleCloseModal}
                  >
                    <i className="fas fa-times"></i> Annuler
                  </button>
                  <button type="submit" className="btn btn-primary gradient-pink" disabled={loading}>
                    <i className="fas fa-save"></i> Créer la commande
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Status Modal */}
      {showStatusModal && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header gradient-pink text-white">
                <h5 className="modal-title">
                  <i className="fas fa-edit"></i> Changer le statut
                </h5>
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  onClick={() => setShowStatusModal(false)}
                ></button>
              </div>
              <div className="modal-body">
                <label className="form-label">Nouveau statut :</label>
                <select
                  className="form-select"
                  value={statusUpdate.newStatus}
                  onChange={(e) =>
                    setStatusUpdate({ ...statusUpdate, newStatus: e.target.value })
                  }
                >
                  <option value="PENDING">En attente</option>
                  <option value="CONFIRMED">Confirmée</option>
                  <option value="IN_DELIVERY">En livraison</option>
                  <option value="DELIVERED">Livrée</option>
                  <option value="CANCELLED">Annulée</option>
                </select>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowStatusModal(false)}
                >
                  Annuler
                </button>
                <button
                  type="button"
                  className="btn btn-primary gradient-pink"
                  onClick={handleUpdateStatus}
                  disabled={loading}
                >
                  Confirmer
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default OrdersPage;