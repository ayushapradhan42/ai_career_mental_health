const axios = require('axios');

const FLASK_URL = process.env.FLASK_URL || 'http://localhost:5001';

const flaskClient = axios.create({
  baseURL: FLASK_URL,
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' },
});

const predict = async (endpoint, payload) => {
  try {
    const { data } = await flaskClient.post(endpoint, payload);
    return data;
  } catch (error) {
    if (error.response) {
      throw new Error(`ML Service error: ${error.response.data.error || error.response.statusText}`);
    }
    throw new Error('ML Service is unavailable. Please try again later.');
  }
};

const get = async (endpoint, params = {}) => {
  try {
    const { data } = await flaskClient.get(endpoint, { params });
    return data;
  } catch (error) {
    throw new Error('ML Service is unavailable.');
  }
};

module.exports = { predict, get };
