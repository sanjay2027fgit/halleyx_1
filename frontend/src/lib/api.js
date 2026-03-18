import axios from 'axios';

// Create a custom axios instance
// Assumes backend is running on 5000 and frontend can access it via localhost or proxy
const api = axios.create({
  baseURL: 'http://localhost:5000/api', // To be environment variable driven ideally
  headers: {
    'Content-Type': 'application/json',
  },
});

export default api;
