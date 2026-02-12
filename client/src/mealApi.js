import axios from 'axios';

const defaultBaseUrl = (() => {
  if (typeof window === 'undefined') return 'http://localhost:80';
  // Frontend runs on :8530; backend is exposed on :80 on same host.
  return `http://${window.location.hostname}:80`;
})();

const api = axios.create({
  baseURL: import.meta?.env?.VITE_API_URL || defaultBaseUrl,
  headers: {
    'Content-Type': 'application/json',
  },
});

const mealApi = {
  getMeals: async (filters = {}) => {
    const params = new URLSearchParams();
    if (filters.protein) params.append('protein', filters.protein);
    if (filters.cuisine) params.append('cuisine', filters.cuisine);
    if (filters.difficulty) params.append('difficulty', filters.difficulty);
    if (filters.search) params.append('search', filters.search);
    
    const response = await api.get(`/api/meals?${params.toString()}`);
    return response.data;
  },

  getMeal: async (id) => {
    const response = await api.get(`/api/meals/${id}`);
    return response.data;
  },

  generateVariations: async (mealId) => {
    const response = await api.post(`/api/meals/${mealId}/variations`);
    return response.data;
  },

  generateFreestyle: async (params) => {
    const response = await api.post('/api/freestyle/generate', params);
    return response.data;
  },

  addMeal: async (meal) => {
    const response = await api.post('/api/meals', meal);
    return response.data;
  },

  getMealResearch: async (mealId) => {
    const response = await api.post(`/api/meals/${mealId}/research`);
    return response.data;
  },

  getFreestyleResearch: async (meal) => {
    const response = await api.post('/api/freestyle/research', meal);
    return response.data;
  },

  getWeeklySuggestions: async () => {
    const response = await api.get('/api/suggestions/weekly');
    return response.data;
  },

  getRandomMeal: async (filters = {}) => {
    const response = await api.post('/api/suggestions/random', filters);
    return response.data;
  },

  getPlans: async () => {
    const response = await api.get('/api/plans');
    return response.data;
  },

  savePlan: async (plan) => {
    const response = await api.post('/api/plans', plan);
    return response.data;
  },

  updatePlan: async (id, plan) => {
    const response = await api.put(`/api/plans/${id}`, plan);
    return response.data;
  },

  deletePlan: async (id) => {
    const response = await api.delete(`/api/plans/${id}`);
    return response.data;
  },

  checkAIStatus: async () => {
    const response = await api.get('/api/health/ai');
    return response.data;
  },
};

export default mealApi;
