import './App.css';
import LandingPage from './pages/LandingPage/LandingPage';
import { HashRouter as Router, Routes, Route } from "react-router-dom";
import RegisterPage from './pages/RegisterPage/RegisterPage';
import LoginPage from './pages/LoginPage/LoginPage';
/*Package.json should always have path "/CSE442/2025-Fall/cse-442d/" */

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<LandingPage/>}/>
        <Route path="/register" element={<RegisterPage/>}/>
        <Route path="/login" element={<LoginPage/>}/>
      </Routes>
    </Router>
  );
}

export default App;
