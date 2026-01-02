import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import AppNavbar from '../Navbar/AppNavbar';
import { clientsAPI } from '../../services/api';

function ClientsPage() {
  const [clients, setClients] = useState([]);
  const [filteredClients, setFilteredClients] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [currentClient, setCurrentClient] = useState({
    id: null,
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: ''
  });
  const [alert, setAlert] = useState({ show: false, message: '', type: '' });

  useEffect(() => {
    loadClients();
  }, []);

  useEffect(() => {
    filterClients();
  }, [searchTerm, clients]);

  const loadClients = async () => {
    setLoading(true);
    try {
      const response = await clientsAPI.getAll();
      setClients(response.data);
      showAlert('Clients chargés avec succès!', 'success');
    } catch (error) {
      console.error('Erreur:', error);
      showAlert('Erreur lors du chargement des clients', 'danger');
    } finally {
      setLoading(false);
    }
  };

  const filterClients = () => {
    if (!searchTerm) {
      setFilteredClients(clients);
      return;
    }

    const filtered = clients.filter(client =>
      client.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      client.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      client.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      client.phone.includes(searchTerm) ||
      client.address.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredClients(filtered);
  };

  const showAlert = (message, type) => {
    setAlert({ show: true, message, type });
    setTimeout(() => setAlert({ show: false, message: '', type: '' }), 5000);
  };

  const handleOpenModal = (client = null) => {
    if (client) {
      setCurrentClient(client);
      setEditMode(true);
    } else {
      setCurrentClient({
        id: null,
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        address: ''
      });
      setEditMode(false);
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditMode(false);
    setCurrentClient({
      id: null,
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      address: ''
    });
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setCurrentClient(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (editMode) {
        await clientsAPI.update(currentClient.id, currentClient);
        showAlert('Client modifié avec succès!', 'success');
      } else {
        await clientsAPI.create(currentClient);
        showAlert('Client créé avec succès!', 'success');
      }
      handleCloseModal();
      loadClients();
    } catch (error) {
      console.error('Erreur:', error);
      showAlert(
        error.response?.data?.message || 'Erreur lors de la sauvegarde',
        'danger'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer ce client ?')) {
      return;
    }

    setLoading(true);
    try {
      await clientsAPI.delete(id);
      showAlert('Client supprimé avec succès!', 'success');
      loadClients();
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

  return (
    <>
      <AppNavbar title="Gestion des Clients" gradient="gradient-purple" />
      <div className="page-container gradient-purple">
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
          <div className="card mb-4">
            <div className="card-body">
              <div className="row align-items-center">
                <div className="col-md-6">
                  <h4 className="mb-0">
                    <i className="fas fa-users text-primary"></i> Gestion des Clients
                  </h4>
                  <small className="text-muted">Total: {clients.length} clients</small>
                </div>
                <div className="col-md-6 text-end">
                  <button
                    className="btn btn-primary gradient-purple me-2"
                    onClick={() => handleOpenModal()}
                  >
                    <i className="fas fa-plus"></i> Nouveau Client
                  </button>
                  <button className="btn btn-outline-secondary" onClick={loadClients}>
                    <i className="fas fa-sync-alt"></i> Actualiser
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Search */}
          <div className="card mb-4">
            <div className="card-body">
              <div className="input-group">
                <span className="input-group-text">
                  <i className="fas fa-search"></i>
                </span>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Rechercher un client (prénom, nom, email, téléphone, adresse...)"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
                {searchTerm && (
                  <button
                    className="btn btn-outline-secondary"
                    onClick={() => setSearchTerm('')}
                  >
                    <i className="fas fa-times"></i>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Table */}
          <div className="card">
            <div className="card-header gradient-purple card-header-gradient">
              <h5 className="mb-0">
                <i className="fas fa-list"></i> Liste des Clients
                {searchTerm && (
                  <span className="badge bg-light text-dark ms-2">
                    {filteredClients.length} résultat(s)
                  </span>
                )}
              </h5>
            </div>
            <div className="card-body p-0">
              <div className="table-responsive">
                <table className="table table-hover mb-0">
                  <thead className="table-light">
                    <tr>
                      <th><i className="fas fa-hashtag me-2"></i>ID</th>
                      <th><i className="fas fa-user me-2"></i>Nom Complet</th>
                      <th><i className="fas fa-envelope me-2"></i>Email</th>
                      <th><i className="fas fa-phone me-2"></i>Téléphone</th>
                      <th><i className="fas fa-map-marker-alt me-2"></i>Adresse</th>
                      <th><i className="fas fa-calendar-alt me-2"></i>Date Création</th>
                      <th className="text-center"><i className="fas fa-cog me-2"></i>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredClients.length === 0 ? (
                      <tr>
                        <td colSpan="7" className="text-center py-5">
                          <i className="fas fa-inbox fa-3x text-muted mb-3 d-block"></i>
                          <p className="text-muted">
                            {searchTerm
                              ? 'Aucun client trouvé pour cette recherche'
                              : 'Aucun client pour le moment'}
                          </p>
                        </td>
                      </tr>
                    ) : (
                      filteredClients.map((client) => (
                        <tr key={client.id}>
                          <td>
                            <strong>#{client.id}</strong>
                          </td>
                          <td>
                            <div className="d-flex align-items-center">
                              <div className="avatar bg-primary text-white rounded-circle me-2"
                                   style={{ width: '35px', height: '35px', lineHeight: '35px', textAlign: 'center' }}>
                                {client.firstName.charAt(0)}{client.lastName.charAt(0)}
                              </div>
                              <div>
                                <strong>{client.firstName} {client.lastName}</strong>
                              </div>
                            </div>
                          </td>
                          <td>
                            <i className="fas fa-envelope text-primary"></i> {client.email}
                          </td>
                          <td>
                            <i className="fas fa-phone text-success"></i> {client.phone}
                          </td>
                          <td>
                            <i className="fas fa-map-marker-alt text-danger"></i>{' '}
                            <small>{client.address}</small>
                          </td>
                          <td>
                            <small className="text-muted">{formatDate(client.createdAt)}</small>
                          </td>
                          <td className="text-center">
                            <button
                              className="btn btn-sm btn-warning me-1"
                              onClick={() => handleOpenModal(client)}
                              title="Modifier"
                            >
                              <i className="fas fa-edit"></i>
                            </button>
                            <button
                              className="btn btn-sm btn-danger"
                              onClick={() => handleDelete(client.id)}
                              title="Supprimer"
                            >
                              <i className="fas fa-trash"></i>
                            </button>
                          </td>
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
            <Link to="/admin-dashboard" className="btn btn-outline-light">
              <i className="fas fa-arrow-left"></i> Retour au Dashboard
            </Link>
          </div>
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-lg">
            <div className="modal-content">
              <div className="modal-header gradient-purple text-white">
                <h5 className="modal-title">
                  <i className="fas fa-user"></i>{' '}
                  {editMode ? 'Modifier le client' : 'Nouveau client'}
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
                      <label className="form-label">
                        <i className="fas fa-user me-2 text-primary"></i>Prénom *
                      </label>
                      <input
                        type="text"
                        className="form-control"
                        name="firstName"
                        value={currentClient.firstName}
                        onChange={handleInputChange}
                        placeholder="Ex: Demo"
                        minLength="2"
                        maxLength="50"
                        required
                      />
                    </div>
                    <div className="col-md-6 mb-3">
                      <label className="form-label">
                        <i className="fas fa-user me-2 text-primary"></i>Nom *
                      </label>
                      <input
                        type="text"
                        className="form-control"
                        name="lastName"
                        value={currentClient.lastName}
                        onChange={handleInputChange}
                        placeholder="Ex: Test"
                        minLength="2"
                        maxLength="50"
                        required
                      />
                    </div>
                  </div>

                  <div className="row">
                    <div className="col-md-6 mb-3">
                      <label className="form-label">
                        <i className="fas fa-envelope me-2 text-primary"></i>Email *
                      </label>
                      <input
                        type="email"
                        className="form-control"
                        name="email"
                        value={currentClient.email}
                        onChange={handleInputChange}
                        placeholder="Ex: demoTest@example.com"
                        required
                      />
                    </div>
                    <div className="col-md-6 mb-3">
                      <label className="form-label">
                        <i className="fas fa-phone me-2 text-success"></i>Téléphone *
                      </label>
                      <input
                        type="tel"
                        className="form-control"
                        name="phone"
                        value={currentClient.phone}
                        onChange={handleInputChange}
                        placeholder="Ex: 0000000000"
                        pattern="^(\+212|0)[5-7][0-9]{8}$"
                        required
                      />
                      <small className="text-muted">Format: 06XXXXXXXX ou +212XXXXXXXXX</small>
                    </div>
                  </div>

                  <div className="mb-3">
                    <label className="form-label">
                      <i className="fas fa-map-marker-alt me-2 text-danger"></i>Adresse *
                    </label>
                    <textarea
                      className="form-control"
                      name="address"
                      value={currentClient.address}
                      onChange={handleInputChange}
                      rows="2"
                      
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
                  <button type="submit" className="btn btn-primary gradient-purple" disabled={loading}>
                    <i className="fas fa-save"></i>{' '}
                    {editMode ? 'Modifier' : 'Créer'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default ClientsPage;