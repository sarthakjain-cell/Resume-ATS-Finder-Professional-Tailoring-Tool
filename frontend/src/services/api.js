import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const analyzeResume = async (resumeFile, jobDescription) => {
  const formData = new FormData();
  formData.append('resume', resumeFile);
  formData.append('job_description', jobDescription);

  try {
    const response = await axios.post(`${API_URL}/analyze`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  } catch (error) {
    if (error.response) {
      throw new Error(error.response.data.error || 'Failed to analyze resume');
    }
    throw new Error('Network error. The server could not be reached. Please check your backend connection.');
  }
};

export const checkHealth = async () => {
  try {
    // Dynamically deduce backend health url from API_URL
    const baseUrl = API_URL.endsWith('/api') ? API_URL.slice(0, -4) : API_URL;
    const response = await axios.get(`${baseUrl}/health`);
    return response.data;
  } catch (error) {
    throw new Error('Backend is not running.');
  }
};

