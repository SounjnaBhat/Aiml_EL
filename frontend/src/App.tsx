import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import RegisterPatient from './pages/RegisterPatient';
import ManagePatients from './pages/ManagePatients';
import Alerts from './pages/Alerts';
import Monitoring from './pages/Monitoring';

function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/register" element={<RegisterPatient />} />
          <Route path="/patients" element={<ManagePatients />} />
          <Route path="/alerts" element={<Alerts />} />
          <Route path="/monitoring" element={<Monitoring />} />
        </Routes>
      </Layout>
    </Router>
  );
}

export default App;
