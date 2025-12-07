import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// RFP APIs
export const rfpAPI = {
    create: (data) => api.post('/rfps', data),
    getAll: () => api.get('/rfps'),
    getById: (id) => api.get(`/rfps/${id}`),
    send: (id, vendorIds) => api.post(`/rfps/${id}/send`, { vendorIds }),
    getProposals: (id) => api.get(`/rfps/${id}/proposals`),
    compare: (id) => api.get(`/rfps/${id}/compare`),
};

// Vendor APIs
export const vendorAPI = {
    create: (data) => api.post('/vendors', data),
    getAll: () => api.get('/vendors'),
    getById: (id) => api.get(`/vendors/${id}`),
    update: (id, data) => api.put(`/vendors/${id}`, data),
    delete: (id) => api.delete(`/vendors/${id}`),
};

// Proposal APIs
export const proposalAPI = {
    simulate: (data) => api.post('/proposals/simulate', data),
};

export default api;
