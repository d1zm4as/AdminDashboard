//node modules
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

//Styles
import './index.css';
//components
import { App } from '@/App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
