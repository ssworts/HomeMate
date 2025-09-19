import './App.css';
import LandingPage from './pages/LandingPage/LandingPage';
import { HashRouter as Router, Routes, Route } from "react-router-dom";
import RegisterPage from './pages/RegisterPage/RegisterPage';
import LoginPage from './pages/LoginPage/LoginPage';
<<<<<<< HEAD
import HomePage from './pages/HomePage/HomePage';

=======
import ForgotPassword from './pages/ForgotPassword/ForgotPassword';
>>>>>>> 4595472c5e3efae3c14919fabd8d79b899969038

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<LandingPage/>}/>
        <Route path="/register" element={<RegisterPage/>}/>
        <Route path="/login" element={<LoginPage/>}/>
<<<<<<< HEAD
        <Route path="/home" element={<HomePage />} />
=======
        <Route path="/forgot" element={<ForgotPassword/>}/>
>>>>>>> 4595472c5e3efae3c14919fabd8d79b899969038
      </Routes>
    </Router>
  );
}

export default App;
