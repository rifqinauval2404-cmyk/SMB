import axios from 'axios';

const apiClient = axios.create({
  baseURL: 'http://localhost:5000/api', // Alamat backend kamu
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor untuk otomatis mengirimkan Token JWT jika user sudah login
apiClient.interceptors.request.use((config) => {
  // PERBAIKAN DI SINI: Ganti 'token' menjadi 'lmsToken'
  const token = localStorage.getItem('lmsToken'); 
  
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default apiClient;