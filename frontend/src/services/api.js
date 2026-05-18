import axios from "axios";

const apiClient = axios.create({
  baseURL: "http://localhost:4000/api",
});

const api = {
  setToken: (token) => {
    if (token) {
      apiClient.defaults.headers.common.Authorization = `Bearer ${token}`;
    } else {
      delete apiClient.defaults.headers.common.Authorization;
    }
  },
  post: (path, data) => apiClient.post(path, data),
  get: (path) => apiClient.get(path),
  put: (path, data) => apiClient.put(path, data),
  delete: (path) => apiClient.delete(path),
};

export default api;
