import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AssessmentProvider } from './context/AssessmentContext';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import ControlFamily from './pages/ControlFamily';
import ControlDetail from './pages/ControlDetail';
import POAMTracker from './pages/POAMTracker';
import Reports from './pages/Reports';
import Setup from './pages/Setup';

function App() {
  return (
    <AssessmentProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/setup" element={<Setup />} />
          <Route path="/" element={<Layout />}>
            <Route index element={<Dashboard />} />
            <Route path="family/:familyId" element={<ControlFamily />} />
            <Route path="control/:controlId" element={<ControlDetail />} />
            <Route path="poam" element={<POAMTracker />} />
            <Route path="reports" element={<Reports />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AssessmentProvider>
  );
}

export default App;

