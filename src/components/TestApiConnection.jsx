
import React, { useState, useEffect } from 'react';
import axios from 'axios';

function TestApiConnection() {
  const [status, setStatus] = useState('Loading...');
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  
  const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';
  
  useEffect(() => {
    const testConnection = async () => {
      try {
        setStatus('Testing connection...');
        console.log('Testing API connection to:', apiUrl);
        
        
        const response = await axios.get(`${apiUrl}/rooms`, {
          withCredentials: true,
          headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json'
          }
        });
        
        console.log('API Response:', response);
        setData(response.data);
        setStatus('Connection successful!');
      } catch (err) {
        console.error('API Connection Error:', err);
        setError(err);
        setStatus('Connection failed');
      }
    };
    
    testConnection();
  }, [apiUrl]);
  
  return (
    <div style={{ padding: '20px', maxWidth: '800px', margin: '0 auto' }}>
      <h2>API Connection Test</h2>
      <div style={{ marginBottom: '20px' }}>
        <strong>Status:</strong> <span style={{ color: status.includes('failed') ? 'red' : status.includes('successful') ? 'green' : 'blue' }}>{status}</span>
      </div>
      
      <div style={{ marginBottom: '20px' }}>
        <strong>Testing URL:</strong> {apiUrl}
      </div>
      
      {error && (
        <div style={{ marginBottom: '20px', color: 'red', border: '1px solid red', padding: '10px', borderRadius: '4px' }}>
          <strong>Error:</strong> {error.message}
          {error.response && (
            <div>
              <div>Status: {error.response.status}</div>
              <div>Status Text: {error.response.statusText}</div>
              <pre>{JSON.stringify(error.response.data, null, 2)}</pre>
            </div>
          )}
        </div>
      )}
      
      {data && (
        <div style={{ marginBottom: '20px' }}>
          <strong>Response Data:</strong>
          <pre style={{ background: '#f5f5f5', padding: '10px', borderRadius: '4px', overflow: 'auto' }}>
            {JSON.stringify(data, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
}

export default TestApiConnection;