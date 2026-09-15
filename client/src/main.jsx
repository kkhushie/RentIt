import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import App from './App.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import 'leaflet/dist/leaflet.css';
import './index.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <App />
        <Toaster
          position="top-center"
          toastOptions={{
            duration: 3500,
            style: {
              background: '#0b1f1c',
              color: '#eef5f4',
              borderRadius: '999px',
              padding: '10px 18px',
              fontWeight: 600,
            },
            success: { iconTheme: { primary: '#2f9e8f', secondary: '#0b1f1c' } },
          }}
        />
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>
);
