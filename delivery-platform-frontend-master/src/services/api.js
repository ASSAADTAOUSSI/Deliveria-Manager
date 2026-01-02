import axios from 'axios';

const API_BASE = {
  clients: 'http://localhost:8081/api/clients',
  orders: 'http://localhost:8082/api/orders',
  deliveries: 'http://localhost:8083/api/deliveries',
  deliveryPersons: 'http://localhost:8083/api/delivery-persons'
};

// Clients API
export const clientsAPI = {
  getAll: () => axios.get(API_BASE.clients),
  getById: (id) => axios.get(`${API_BASE.clients}/${id}`),
  create: (data) => axios.post(API_BASE.clients, data),
  update: (id, data) => axios.put(`${API_BASE.clients}/${id}`, data),
  delete: (id) => axios.delete(`${API_BASE.clients}/${id}`),
  search: (keyword) => axios.get(`${API_BASE.clients}/search?keyword=${keyword}`)
};

// Orders API
export const ordersAPI = {
  getAll: () => axios.get(API_BASE.orders),
  getById: (id) => axios.get(`${API_BASE.orders}/${id}`),
  create: (data) => axios.post(API_BASE.orders, data),
  update: (id, data) => axios.put(`${API_BASE.orders}/${id}`, data),
  updateStatus: (id, status) => axios.put(`${API_BASE.orders}/${id}/status?status=${status}`),
  delete: (id) => axios.delete(`${API_BASE.orders}/${id}`)
};

// Deliveries API
export const deliveriesAPI = {
  getAll: () => axios.get(API_BASE.deliveries),
  getById: (id) => axios.get(`${API_BASE.deliveries}/${id}`),
  assignDelivery: (orderId, deliveryPersonId) => 
    axios.post(`${API_BASE.deliveries}?orderId=${orderId}&deliveryPersonId=${deliveryPersonId}`),
  updateStatus: (id, status) => 
    axios.put(`${API_BASE.deliveries}/${id}/status?status=${status}`),
  getByPerson: (personId) => axios.get(`${API_BASE.deliveries}/person/${personId}`)
};

// Delivery Persons API
export const deliveryPersonsAPI = {
  getAll: () => axios.get(API_BASE.deliveryPersons),
  getById: (id) => axios.get(`${API_BASE.deliveryPersons}/${id}`),
  create: (data) => axios.post(API_BASE.deliveryPersons, data),
  update: (id, data) => axios.put(`${API_BASE.deliveryPersons}/${id}`, data),
  delete: (id) => axios.delete(`${API_BASE.deliveryPersons}/${id}`),
  getAvailable: () => axios.get(`${API_BASE.deliveryPersons}/available`)
};