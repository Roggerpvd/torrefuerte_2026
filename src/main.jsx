import React from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/archivo/wdth.css';
import './styles/tokens.css';
import './styles/base.css';
import './styles/components.css';
import './styles/sections.css';
import './styles/form.css';
import './styles/efectos.css';

const raiz = createRoot(document.getElementById('root'));
const esPanel = /^\/admin\/?$/.test(window.location.pathname);

// El panel de administración se carga aparte: la web pública no descarga su código
(esPanel ? import('./admin/Admin.jsx') : import('./App.jsx')).then(({ default: Pantalla }) =>
  raiz.render(
    <React.StrictMode>
      <Pantalla />
    </React.StrictMode>,
  ),
);
