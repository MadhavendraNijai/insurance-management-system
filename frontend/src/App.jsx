import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

// Customer Pages
import CustomerIndex from './pages/customer/CustomerIndex';
import CustomerDashboard from './pages/customer/CustomerDashboard';
import OurStory from './pages/customer/OurStory';
import ContactUs from './pages/customer/ContactUs';
import PolicyPage from './pages/customer/PolicyPage';
import CustomerLogin from './pages/auth/CustomerLogin';
import CustomerRegister from './pages/auth/CustomerRegister';
import AgentDashboard from './pages/agent/AgentDashboard';
import AgentLogin from './pages/agent/AgentLogin';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminLogin from './pages/admin/AdminLogin';
import AdminProtectedRoute from './components/AdminProtectedRoute';

export default function App() {
  return (
    <Router>
      <div className="min-h-screen bg-[#040711] text-slate-100 flex flex-col">
        <main className="flex-1">
          <Routes>
            {/* Customer Routes */}
            <Route path="/" element={<CustomerIndex />} />
            <Route path="/customer-login" element={<CustomerLogin />} />
            <Route path="/customer-register" element={<CustomerRegister />} />
            <Route path="/customer-dashboard" element={<CustomerDashboard />} />
            <Route path="/policy" element={<PolicyPage />} />
            <Route path="/our-story" element={<OurStory />} />
            <Route path="/contact" element={<ContactUs />} />
            <Route path="/agent-dashboard" element={<AgentDashboard />} />
            <Route path="/agent-login" element={<AgentLogin />} />
            <Route
              path="/admin-dashboard"
              element={
                <AdminProtectedRoute>
                  <AdminDashboard />
                </AdminProtectedRoute>
              }
            />
            <Route path="/admin-login" element={<AdminLogin />} />
            {/* Catch-all Fallback */}
            <Route path="*" element={<CustomerIndex />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}