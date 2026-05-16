import React from 'react';
import Dashboard from './components/Dashboard';

function App() {
  return (
    <div className="app-container">
      <header>
        <h1>Bản đồ Định vị & Chuyển hóa</h1>
        <p>Hệ thống giám sát và đối chiếu hành trình phát triển cá nhân PTP</p>
      </header>
      <main>
        <Dashboard />
      </main>
    </div>
  );
}

export default App;
