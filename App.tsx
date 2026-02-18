
import React from 'react';
import { HashRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home';
import Survey from './pages/Survey';
import Results from './pages/Results';
import CheatDay from './pages/CheatDay';
import WorldCuisine from './pages/WorldCuisine';
import FridgeScanner from './pages/FridgeScanner';

const App: React.FC = () => {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/survey/:mode" element={<Survey />} />
          <Route path="/results/:mode" element={<Results />} />
          <Route path="/cheat-day" element={<CheatDay />} />
          <Route path="/world-cuisine" element={<WorldCuisine />} />
          <Route path="/fridge-scanner" element={<FridgeScanner />} />
          <Route path="/favorites" element={<div className="p-8 text-center text-neutral-400">お気に入りはまだありません</div>} />
          <Route path="/settings" element={<div className="p-8 text-center text-neutral-400">設定画面</div>} />
        </Routes>
      </Layout>
    </Router>
  );
};

export default App;
