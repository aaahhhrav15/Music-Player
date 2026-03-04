import axios from 'axios';

const apiClient = axios.create({
  baseURL: 'https://saavn.sumit.co/api',
  timeout: 15_000,
  headers: { Accept: 'application/json' },
});

export default apiClient;
