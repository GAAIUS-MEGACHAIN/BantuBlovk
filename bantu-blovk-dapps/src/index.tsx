import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { TokenFactory, DappFactory, NFTFactory } from './Factory';

const root = ReactDOM.createRoot(document.getElementById('root')!);
root.render(
  <React.StrictMode>
    <App />
    <TokenFactory />
    <DappFactory />
    <NFTFactory />
  </React.StrictMode>
);
