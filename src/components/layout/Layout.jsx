/**
 * @file src/components/layout/Layout.jsx
 * @description Componente di layout principale che definisce la struttura comune
 * a tutte le pagine dell'applicazione. Include elementi come la barra di navigazione (Navbar)
 * e un contenitore principale per il contenuto delle diverse pagine.
 */

import React from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from './Navbar'; // Importiamo il componente della barra di navigazione.

export default function Layout() {
  return (
    <>
      {/* La Navbar è renderizzata qui, quindi sarà presente in tutte le pagine
          che utilizzano questo layout. */}
      <Navbar />

      {/* Il contenitore principale per il contenuto delle pagine.
          'container' e 'my-4' sono classi di Bootstrap per lo stile. */}
      <main className="container my-4">
        {/**
         * Il componente <Outlet /> è un segnaposto fornito da React Router.
         * In questo punto verranno renderizzati i componenti delle rotte "figlie"
         * definite in App.jsx. Ad esempio, se l'URL è '/', <Outlet /> renderizzerà
         * il componente <HomePage />. Se l'URL è '/login', renderizzerà <LoginPage />,
         * e così via.
         */}
        <Outlet />
      </main>
    </>
  );
}