import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
});

export const fetchTrees = () => api.get('/api/trees');
export const createTree = (treeJson) => api.post('/api/trees', { tree_json: treeJson });
export const updateTree = (id, treeJson) => api.put(`/api/trees/${id}`, { tree_json: treeJson });
export const deleteTree = (id) => api.delete(`/api/trees/${id}`);

export default api;
