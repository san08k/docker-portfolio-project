import React, { useState, useEffect } from 'react';
import './App.css';

function App() {
  const [visitCount, setVisitCount] = useState('...');

  useEffect(() => {
    // The '/api/visits' path will be correctly routed by our Nginx proxy
    fetch('/api/visits')
      .then(response => response.json())
      .then(data => setVisitCount(data.visits))
      .catch(error => {
        console.error("Failed to fetch visit count:", error);
        setVisitCount('Error');
      });
  }, []);

  return (
    <div className="App">
      <header className="App-header">
        <h1>Visitor Tracker</h1>
        <p>You are visitor number:</p>
        <p className="visit-count">{visitCount}</p>
      </header>
    </div>
  );
}

export default App;
