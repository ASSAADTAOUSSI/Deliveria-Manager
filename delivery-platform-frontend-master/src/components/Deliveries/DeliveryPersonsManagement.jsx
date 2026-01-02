import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import AppNavbar from '../Navbar/AppNavbar';
import authService from '../../services/authService';
import { deliveryPersonsAPI } from '../../services/api';

function DeliveryPersonsManagement() {
  const [persons, setPersons] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [currentPerson, setCurrentPerson] = useState({
    id: null,
    firstName: '',
    lastName: '',
    phone: '',
    vehicleType: 'Moto',
    isAvailable: true
  });
  const [alert, setAlert] = useState({ show: false, message: '', type: '' });

  useEffect(() => {
    loadPersons();
  }, []);

  const loadPersons = async () => {
    setLoading(true);
    try {
      const response = await deliveryPersonsAPI.getAll();
      setPersons(response.data);
      showAlert('Livreurs chargés avec succès!', 'success');
    } catch (error) {
      console.error('Erreur:', error);
      showAlert('Erreur lors du chargement des livreurs', 'danger');
    } finally {
      setLoading(false);
    }
  };

  const showAlert = (message, type) => {
    setAlert({ show: true, message, type });
    setTimeout(() => setAlert({ show: false, message: '', type: '' }), 5000);
  };

  const handleOpenModal = (person = null) => {
    if (person) {
      setCurrentPerson(person);
      setEditMode(true);
    } else {
      setCurrentPerson({
        id: null,
        firstName: '',
        lastName: '',
        phone: '',
        vehicleType: 'Moto',
        isAvailable: true
      });
      setEditMode(false);
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditMode(false);
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setCurrentPerson(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (editMode) {
        await deliveryPersonsAPI.update(currentPerson.id, currentPerson);
        showAlert('Livreur modifié avec succès!', 'success');
      } else {
        await deliveryPersonsAPI.create(currentPerson);
        showAlert('Livreur créé avec succès!', 'success');
      }
      handleCloseModal();
      loadPersons();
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
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer ce livreur ?')) {
      return;
    }

    setLoading(true);
    try {
      await deliveryPersonsAPI.delete(id);
      showAlert('Livreur supprimé avec succès!', 'success');
      loadPersons();
    } catch (error) {
      console.error('Erreur:', error);
      showAlert('Erreur lors de la suppression', 'danger');
    } finally {
      setLoading(false);
    }
  };

  const toggleAvailability = async (person) => {
    setLoading(true);
    try {
      await deliveryPersonsAPI.update(person.id, {
        ...person,
        isAvailable: !person.isAvailable
      });
      showAlert('Disponibilité mise à jour!', 'success');
      loadPersons();
    } catch (error) {
      console.error('Erreur:', error);
      showAlert('Erreur lors de la mise à jour', 'danger');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <AppNavbar title="Gestion des Livreurs" gradient="gradient-blue" />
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

          {/* Header */}
          <div className="card mb-4">
            <div className="card-body">
              <div className="row align-items-center">
                <div className="col-md-6">
                  <h4 className="mb-0">
                    <i className="fas fa-motorcycle text-primary"></i> Gestion des Livreurs
                  </h4>
                  <small className="text-muted">Total: {persons.length} livreurs</small>
                </div>
                <div className="col-md-6 text-end">
                  <button
                    className="btn btn-primary gradient-blue me-2"
                    onClick={() => handleOpenModal()}
                  >
                    <i className="fas fa-plus"></i> Nouveau Livreur
                  </button>
                  <button className="btn btn-outline-secondary" onClick={loadPersons}>
                    <i className="fas fa-sync-alt"></i> Actualiser
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="row mb-4">
            <div className="col-md-6">
              <div className="stats-card">
                <i className="fas fa-check-circle fa-3x text-success mb-3"></i>
                <h2 className="fw-bold">
                  {persons.filter(p => p.isAvailable).length}
                </h2>
                <p className="text-muted">Disponibles</p>
              </div>
            </div>
            <div className="col-md-6">
              <div className="stats-card">
                <i className="fas fa-ban fa-3x text-secondary mb-3"></i>
                <h2 className="fw-bold">
                  {persons.filter(p => !p.isAvailable).length}
                </h2>
                <p className="text-muted">Occupés</p>
              </div>
            </div>
          </div>

          {/* Cards Grid */}
          <div className="card">
            <div className="card-header gradient-blue card-header-gradient">
              <h5 className="mb-0">
                <i className="fas fa-users"></i> Liste des Livreurs
              </h5>
            </div>
            <div className="card-body">
              {persons.length === 0 ? (
                <div className="text-center py-5">
                  <i className="fas fa-inbox fa-3x text-muted mb-3 d-block"></i>
                  <p className="text-muted">Aucun livreur pour le moment</p>
                  <button
                    className="btn btn-primary gradient-blue"
                    onClick={() => handleOpenModal()}
                  >
                    <i className="fas fa-plus"></i> Ajouter le premier livreur
                  </button>
                </div>
              ) : (
                <div className="row">
                  {persons.map((person) => (
                    <div key={person.id} className="col-md-4 mb-4">
                      <div className="card h-100 shadow-sm">
                        <div className="card-body text-center">
                          <div className="position-relative d-inline-block mb-3">
                            <i className="fas fa-user-circle fa-4x text-primary"></i>
                            <span
                              className={`position-absolute bottom-0 end-0 badge rounded-pill ${
                                person.isAvailable ? 'bg-success' : 'bg-secondary'
                              }`}
                              style={{ fontSize: '0.7rem' }}
                            >
                              {person.isAvailable ? 'Dispo' : 'Occupé'}
                            </span>
                          </div>

                          <h5 className="fw-bold mb-2">
                            {person.firstName} {person.lastName}
                          </h5>

                          <div className="text-muted mb-3">
                            <div className="mb-1">
                              <i className="fas fa-phone text-success"></i> {person.phone}
                            </div>
                            <div>
                              <i className="fas fa-motorcycle text-primary"></i> {person.vehicleType}
                            </div>
                          </div>

                          <div className="d-grid gap-2">
                            <button
                              className={`btn btn-sm ${
                                person.isAvailable ? 'btn-warning' : 'btn-success'
                              }`}
                              onClick={() => toggleAvailability(person)}
                            >
                              <i className="fas fa-exchange-alt"></i>{' '}
                              {person.isAvailable ? 'Marquer occupé' : 'Marquer disponible'}
                            </button>

                            <div className="btn-group">
                              <button
                                className="btn btn-sm btn-outline-primary"
                                onClick={() => handleOpenModal(person)}
                              >
                                <i className="fas fa-edit"></i> Modifier
                              </button>
                              <button
                                className="btn btn-sm btn-outline-danger"
                                onClick={() => handleDelete(person.id)}
                              >
                                <i className="fas fa-trash"></i> Supprimer
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Back Links */}
          <div className="text-center mt-4">
            <Link to="/deliveries" className="btn btn-outline-light me-2">
              <i className="fas fa-truck"></i> Voir les Livraisons
            </Link>
            <Link to="/admin-dashboard" className="btn btn-outline-light">
              <i className="fas fa-arrow-left"></i> Retour au Dashboard
            </Link>
          </div>
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header gradient-blue text-white">
                <h5 className="modal-title">
                  <i className="fas fa-motorcycle"></i>{' '}
                  {editMode ? 'Modifier le livreur' : 'Nouveau livreur'}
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
                      <label className="form-label">Prénom *</label>
                      <input
                        type="text"
                        className="form-control"
                        name="firstName"
                        value={currentPerson.firstName}
                        onChange={handleInputChange}
                        placeholder="Ex: Mohammed"
                        required
                      />
                    </div>
                    <div className="col-md-6 mb-3">
                      <label className="form-label">Nom *</label>
                      <input
                        type="text"
                        className="form-control"
                        name="lastName"
                        value={currentPerson.lastName}
                        onChange={handleInputChange}
                        placeholder="Ex: Hassan"
                        required
                      />
                    </div>
                  </div>

                  <div className="mb-3">
                    <label className="form-label">Téléphone *</label>
                    <input
                      type="tel"
                      className="form-control"
                      name="phone"
                      value={currentPerson.phone}
                      onChange={handleInputChange}
                      placeholder="Ex: 0654789321"
                      required
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label">Type de Véhicule *</label>
                    <select
                      className="form-select"
                      name="vehicleType"
                      value={currentPerson.vehicleType}
                      onChange={handleInputChange}
                      required
                    >
                      <option value="Moto">Moto</option>
                      <option value="Scooter">Scooter</option>
                      <option value="Voiture">Voiture</option>
                      <option value="Vélo">Vélo</option>
                    </select>
                  </div>

                  <div className="form-check">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      name="isAvailable"
                      id="isAvailable"
                      checked={currentPerson.isAvailable}
                      onChange={handleInputChange}
                    />
                    <label className="form-check-label" htmlFor="isAvailable">
                      Disponible pour les livraisons
                    </label>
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
                  <button type="submit" className="btn btn-primary gradient-blue" disabled={loading}>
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

export default DeliveryPersonsManagement;