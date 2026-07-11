import axios from 'axios';

const axiosClient = axios.create({
  baseURL: 'http://localhost:5097/api', 
  headers: {
    'Content-Type': 'application/json',
  },
});

axiosClient.interceptors.request.use(
  (config) => {
    // 1. Čitamo token iz LocalStorage-a (gde ga je tvoja login stranica sačuvala)
    const token = localStorage.getItem('token');
    
    // 2. Ako token postoji, lepimo ga u Authorization zaglavlje u ispravnom Bearer formatu
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default axiosClient;