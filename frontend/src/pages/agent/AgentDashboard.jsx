import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { 
  LayoutDashboard, 
  Users, 
  FileCheck, 
  ShieldCheck, 
  LogOut, 
  Bell, 
  Search, 
  Menu, 
  X,
  Mail,
  Phone,
  CheckCircle,
  Send,
  UserPlus,
  Edit,
  Trash2,
  Eye,
  EyeOff
} from 'lucide-react';
import ClaimsManagementPanel from '../../components/ClaimsManagementPanel';
import DashboardAnalyticsPanel from '../../components/DashboardAnalyticsPanel';
import PolicyManagementPanel from '../../components/PolicyManagementPanel';

const AgentDashboard = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('Dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(() => (typeof window !== 'undefined' ? window.innerWidth >= 768 : true));
  const [searchTerm, setSearchTerm] = useState('');
  const [notification, setNotification] = useState('');

  const [customers, setCustomers] = useState([]);
  const [claims, setClaims] = useState([]);
  const [claimsLoading, setClaimsLoading] = useState(true);
  const [policies, setPolicies] = useState([]);
  const [policiesLoading, setPoliciesLoading] = useState(true);
  const [loading, setLoading] = useState(true);
  const [agentName, setAgentName] = useState('Agent Portal');

  // Modal States
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  
  // Form Data States
  const [formData, setFormData] = useState({ id: '', name: '', email: '', phone: '', password: '' });
  const [visibleCustomerPasswords, setVisibleCustomerPasswords] = useState({});
  const [showEditPassword, setShowEditPassword] = useState(false);

  useEffect(() => {
    // 1. AUTHENTICATION & ROLE CHECK
    const token = localStorage.getItem('token'); // Assuming you store your JWT here upon login
    const role = localStorage.getItem('role');   // Role assigned by admin (e.g., 'agent')
    const storedName = localStorage.getItem('agentName');

    // If there is no token, or the role is not strictly an 'agent', redirect them away immediately
    if (!token || role !== 'agent') {
      localStorage.clear();
      navigate('/agent-login');
      return;
    }

    if (storedName) {
      setAgentName(storedName);
    }

    // Optional: Verify token with backend to ensure the agent wasn't deleted/disabled by admin
    verifyAgentSession(token);
    fetchCustomers();
    fetchClaims();
    fetchPolicies();
  }, [navigate]);

  // Optional backend verification function
  const verifyAgentSession = async (token) => {
    try {
      await axios.get('/api/auth/verify-agent', {
        headers: { Authorization: `Bearer ${token}` }
      });
    } catch (err) {
      console.error('Session verification failed:', err);
      handleLogout();
    }
  };

  const fetchCustomers = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('/api/auth/agent/customers', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setCustomers(response.data);
    } catch (err) {
      console.error('Error fetching customers:', err);
      setNotification('Failed to load customers from server.');
    } finally {
      setLoading(false);
    }
  };

  const fetchClaims = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('/api/claims', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (Array.isArray(response.data)) setClaims(response.data);
    } catch (err) {
      console.error('Error fetching claims:', err);
    } finally {
      setClaimsLoading(false);
    }
  };

  const fetchPolicies = async () => {
    try {
      const response = await axios.get('/api/policies');
      if (Array.isArray(response.data)) setPolicies(response.data);
    } catch (err) {
      console.error('Error fetching policies:', err);
    } finally {
      setPoliciesLoading(false);
    }
  };

  const handleClaimUpdated = (updatedApp) => {
    setClaims((prev) =>
      prev.map((item) =>
        item.applicationId === updatedApp.applicationId ? updatedApp : item
      )
    );
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate('/agent-login');
  };

  // 1. OPEN ADD MODAL
  const openAddModal = () => {
    setFormData({ id: '', name: '', email: '', phone: '', password: '' });
    setIsAddModalOpen(true);
  };

  const toggleCustomerPasswordVisibility = (custId) => {
    setVisibleCustomerPasswords((prev) => ({
      ...prev,
      [custId]: !prev[custId]
    }));
  };

  // 2. OPEN EDIT MODAL
  const openEditModal = (cust) => {
    setFormData({
      id: cust.id,
      name: cust.name,
      email: cust.email,
      phone: cust.phone,
      password: cust.password || ''
    });
    setShowEditPassword(false);
    setIsEditModalOpen(true);
  };

  // SUBMIT ADD CUSTOMER
  const handleAddSubmit = async (e) => {
    e.preventDefault();
    if (formData.password.length < 6) {
      alert('Password must be at least 6 characters.');
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const response = await axios.post('/api/auth/agent/customers', formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setCustomers([response.data.customer, ...customers]);
      setNotification(response.data.message);
      setIsAddModalOpen(false);
      setTimeout(() => setNotification(''), 4000);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to add customer.');
    }
  };

  // SUBMIT UPDATE CUSTOMER
  const handleEditSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const response = await axios.put(`/api/auth/agent/customers/${formData.id}`, formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setCustomers(customers.map(c => c.id === formData.id ? response.data.customer : c));
      setNotification(response.data.message);
      setIsEditModalOpen(false);
      setTimeout(() => setNotification(''), 4000);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update customer details.');
    }
  };

  // DELETE CUSTOMER
  const handleDeleteCustomer = async (id, name) => {
    if (!window.confirm(`Are you sure you want to completely delete customer ${name}?`)) return;

    try {
      const token = localStorage.getItem('token');
      await axios.delete(`/api/auth/agent/customers/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setCustomers(customers.filter(c => c.id !== id));
      setNotification(`Customer ${name} deleted successfully.`);
      setTimeout(() => setNotification(''), 4000);
    } catch (err) {
      alert('Failed to delete customer.');
    }
  };

  const filteredCustomers = customers.filter(cust => 
    cust.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    cust.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    String(cust.id).toLowerCase().includes(searchTerm.toLowerCase())
  );

  const navItems = [
    { name: 'Dashboard', icon: LayoutDashboard },
    { name: 'Customers', icon: Users, badge: customers.length.toString() },
    { name: 'Claims', icon: FileCheck, badge: claims.length.toString() },
    { name: 'Policy', icon: ShieldCheck, badge: policies.length.toString() },
  ];

  return (
    <div className="flex h-screen bg-slate-950 text-slate-100 font-sans relative overflow-x-hidden">
      {/* MOBILE SIDEBAR BACKDROP */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-30 md:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* SIDEBAR */}
      <aside className={`fixed inset-y-0 left-0 z-40 md:static ${isSidebarOpen ? 'translate-x-0 w-64' : '-translate-x-full md:translate-x-0 md:w-20 w-64'} bg-slate-900 border-r border-slate-800 transition-all duration-300 flex flex-col justify-between`}>
        <div>
          <div className="h-16 flex items-center justify-between px-4 border-b border-slate-800">
            <div className="flex items-center gap-3 overflow-hidden">
              <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center font-bold text-xl text-white shadow-lg shadow-blue-600/30 shrink-0">
                P
              </div>
              {isSidebarOpen && <span className="font-bold text-lg tracking-wider text-white">POLICY<span className="text-blue-500">NEST</span></span>}
            </div>
            <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition cursor-pointer">
              {isSidebarOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>

          <nav className="p-3 space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.name;
              return (
                <button
                  key={item.name}
                  onClick={() => {
                    setActiveTab(item.name);
                    if (window.innerWidth < 768) setIsSidebarOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                    isActive ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/25' : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon size={20} className={isActive ? 'text-white' : 'text-slate-400'} />
                    {isSidebarOpen && <span>{item.name}</span>}
                  </div>
                  {isSidebarOpen && item.badge && (
                    <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${isActive ? 'bg-blue-800 text-white' : 'bg-slate-800 text-blue-400'}`}>
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-3 border-t border-slate-800">
          <div className={`flex items-center gap-3 p-2 rounded-xl bg-slate-900/50 border border-slate-800/80 ${!isSidebarOpen && 'justify-center'}`}>
            <div className="w-9 h-9 rounded-full bg-blue-500/20 border border-blue-500/40 text-blue-400 flex items-center justify-center font-semibold shrink-0">
              {agentName ? agentName.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() : 'AG'}
            </div>
            {isSidebarOpen && (
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-white truncate">{agentName}</p>
                <p className="text-xs text-slate-400 truncate">Authorized Agent</p>
              </div>
            )}
            {isSidebarOpen && (
              <button onClick={handleLogout} className="text-slate-400 hover:text-red-400 transition p-1 cursor-pointer" title="Logout">
                <LogOut size={18} />
              </button>
            )}
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT AREA */}
      <div className="flex-1 flex flex-col overflow-hidden min-w-0">
        
        <header className="h-16 bg-slate-900/50 border-b border-slate-800 flex items-center justify-between gap-3 px-4 sm:px-6 backdrop-blur-md">
          <div className="flex items-center gap-3 flex-1 max-w-md min-w-0">
            <button
              onClick={() => setIsSidebarOpen(true)}
              className="md:hidden p-2 rounded-lg bg-slate-800 text-slate-300 hover:text-white shrink-0 cursor-pointer"
              aria-label="Open menu"
            >
              <Menu size={18} />
            </button>
            <div className="relative w-full min-w-0">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search customer name, email, ID..."
                className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-10 pr-4 py-2 text-sm text-slate-200 focus:outline-none focus:border-blue-500 transition"
              />
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button className="relative p-2 rounded-lg bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700 transition">
              <Bell size={18} />
              <span className="absolute top-1 right-1 w-2 h-2 bg-blue-500 rounded-full animate-pulse"></span>
            </button>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-white">Agent Control: {activeTab}</h1>
              <p className="text-xs sm:text-sm text-slate-400">Add, fully modify, or remove customer accounts and associated records.</p>
            </div>
            {activeTab === 'Customers' && (
              <button 
                onClick={openAddModal}
                className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-xl text-sm font-semibold shadow-lg shadow-blue-600/30 transition cursor-pointer w-full sm:w-auto"
              >
                <UserPlus size={16} /> Add Customer
              </button>
            )}
          </div>

          {notification && (
            <div className="p-3 bg-blue-900/50 border border-blue-500/40 text-blue-200 text-sm rounded-lg flex items-center gap-2 transition">
              <Send size={16} className="text-blue-400" />
              {notification}
            </div>
          )}

          {activeTab === 'Customers' && (
            <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-xl">
              <div className="p-4 border-b border-slate-800 flex justify-between items-center bg-slate-900/80">
                <h3 className="font-semibold text-white">PostgreSQL Customer Directory ({filteredCustomers.length})</h3>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-slate-300">
                  <thead className="bg-slate-950/60 text-slate-400 uppercase text-xs border-b border-slate-800">
                    <tr>
                      <th className="py-3.5 px-4 font-semibold">Customer ID</th>
                      <th className="py-3.5 px-4 font-semibold">Customer Details</th>
                      <th className="py-3.5 px-4 font-semibold">Contact</th>
                      <th className="py-3.5 px-4 font-semibold">Credentials</th>
                      <th className="py-3.5 px-4 font-semibold text-center">Active Policies</th>
                      <th className="py-3.5 px-4 font-semibold">Status</th>
                      <th className="py-3.5 px-4 font-semibold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {loading ? (
                      <tr>
                        <td colSpan="7" className="text-center py-8 text-slate-500">Loading customers from database...</td>
                      </tr>
                    ) : filteredCustomers.length > 0 ? (
                      filteredCustomers.map((cust) => (
                        <tr key={cust.id} className="hover:bg-slate-800/40 transition">
                          <td className="py-4 px-4 font-mono text-xs font-semibold text-blue-400">
                            {cust.id}
                          </td>
                          <td className="py-4 px-4">
                            <div className="flex items-center gap-3">
                              <div className="w-9 h-9 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center font-bold text-white text-xs">
                                {cust.name ? cust.name.split(' ').map(n => n[0]).join('') : 'C'}
                              </div>
                              <div>
                                <p className="font-semibold text-white">{cust.name}</p>
                                <p className="text-[11px] text-slate-400">
                                  Joined {new Date(cust.registered_date).toLocaleDateString()}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="py-4 px-4 space-y-1">
                            <div className="flex items-center gap-2 text-xs text-slate-300">
                              <Mail size={13} className="text-slate-400" />
                              <span>{cust.email}</span>
                            </div>
                            <div className="flex items-center gap-2 text-xs text-slate-400">
                              <Phone size={13} className="text-slate-400" />
                              <span>{cust.phone}</span>
                            </div>
                          </td>
                          <td className="py-4 px-4">
                            <div className="flex items-center gap-2 text-xs">
                              <span className="font-mono text-slate-200">
                                {cust.password
                                  ? (visibleCustomerPasswords[cust.id] ? cust.password : '••••••••')
                                  : 'Not saved'}
                              </span>
                              {cust.password && (
                                <button
                                  type="button"
                                  onClick={() => toggleCustomerPasswordVisibility(cust.id)}
                                  className="p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-blue-400 transition cursor-pointer"
                                  title={visibleCustomerPasswords[cust.id] ? 'Hide Password' : 'Show Password'}
                                >
                                  {visibleCustomerPasswords[cust.id] ? <EyeOff size={14} /> : <Eye size={14} />}
                                </button>
                              )}
                            </div>
                          </td>
                          <td className="py-4 px-4 text-center">
                            <span className="inline-block bg-slate-800 px-2.5 py-1 rounded-full text-xs font-semibold text-blue-300 border border-slate-700">
                              {cust.active_policies || 1} Policies
                            </span>
                          </td>
                          <td className="py-4 px-4">
                            <span className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                              <CheckCircle size={12} /> {cust.status || 'Active'}
                            </span>
                          </td>
                          <td className="py-4 px-4 text-right space-x-2">
                            <button 
                              onClick={() => openEditModal(cust)}
                              className="p-1.5 rounded-lg bg-slate-800 hover:bg-blue-600 text-slate-300 hover:text-white transition cursor-pointer"
                              title="Edit All Customer Details"
                            >
                              <Edit size={15} />
                            </button>
                            <button 
                              onClick={() => handleDeleteCustomer(cust.id, cust.name)}
                              className="p-1.5 rounded-lg bg-slate-800 hover:bg-red-600 text-slate-300 hover:text-white transition cursor-pointer"
                              title="Delete Customer"
                            >
                              <Trash2 size={15} />
                            </button>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="7" className="text-center py-8 text-slate-500">
                          No registered customers found matching "{searchTerm}"
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'Dashboard' && (
            <DashboardAnalyticsPanel
              role="agent"
              customers={customers}
              claims={claims}
            />
          )}

          {activeTab === 'Claims' && (
            <ClaimsManagementPanel
              claims={claims}
              loading={claimsLoading}
              searchTerm={searchTerm}
              actorRole="agent"
              actorName={agentName}
              onClaimUpdated={handleClaimUpdated}
              onNotify={(msg) => {
                setNotification(msg);
                setTimeout(() => setNotification(''), 4000);
              }}
            />
          )}

          {activeTab === 'Policy' && (
            <PolicyManagementPanel
              policies={policies}
              loading={policiesLoading}
              searchTerm={searchTerm}
              canManage={false}
            />
          )}

        </main>
      </div>

      {/* --- ADD CUSTOMER MODAL FORM --- */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 border border-slate-800 w-full max-w-md rounded-2xl shadow-2xl overflow-hidden">
            <div className="flex justify-between items-center px-6 py-4 border-b border-slate-800 bg-slate-900/80">
              <h3 className="font-bold text-white text-lg">Add New Customer</h3>
              <button onClick={() => setIsAddModalOpen(false)} className="text-slate-400 hover:text-white cursor-pointer">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleAddSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Full Name</label>
                <input 
                  type="text" 
                  required
                  value={formData.name} 
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  placeholder="John Doe"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Email Address</label>
                <input 
                  type="email" 
                  required
                  value={formData.email} 
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  placeholder="john@example.com"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Phone Number</label>
                <input 
                  type="text" 
                  required
                  value={formData.phone} 
                  onChange={(e) => setFormData({...formData, phone: e.target.value})}
                  placeholder="+1 555-0192"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Temporary Password</label>
                <input 
                  type="password" 
                  required
                  value={formData.password} 
                  onChange={(e) => setFormData({...formData, password: e.target.value})}
                  placeholder="At least 6 characters"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-blue-500"
                />
              </div>
              <div className="flex justify-end gap-3 pt-4 border-t border-slate-800">
                <button 
                  type="button" 
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-sm font-semibold bg-slate-800 text-slate-300 hover:bg-slate-700 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="px-4 py-2 rounded-xl text-sm font-semibold bg-blue-600 text-white hover:bg-blue-500 shadow-lg shadow-blue-600/30 transition cursor-pointer"
                >
                  Create Customer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- EDIT CUSTOMER MODAL FORM --- */}
      {isEditModalOpen && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 border border-slate-800 w-full max-w-md rounded-2xl shadow-2xl overflow-hidden">
            <div className="flex justify-between items-center px-6 py-4 border-b border-slate-800 bg-slate-900/80">
              <h3 className="font-bold text-white text-lg">Edit Customer Details</h3>
              <button onClick={() => setIsEditModalOpen(false)} className="text-slate-400 hover:text-white cursor-pointer">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleEditSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Full Name</label>
                <input 
                  type="text" 
                  required
                  value={formData.name} 
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Email Address</label>
                <input 
                  type="email" 
                  required
                  value={formData.email} 
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Phone Number</label>
                <input 
                  type="text" 
                  required
                  value={formData.phone} 
                  onChange={(e) => setFormData({...formData, phone: e.target.value})}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Customer Password</label>
                <div className="relative">
                  <input 
                    type={showEditPassword ? 'text' : 'password'}
                    value={formData.password} 
                    onChange={(e) => setFormData({...formData, password: e.target.value})}
                    placeholder="Leave blank to keep existing password"
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-3.5 pr-10 py-2.5 text-sm text-slate-200 font-mono focus:outline-none focus:border-blue-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowEditPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-blue-400 cursor-pointer"
                    title={showEditPassword ? 'Hide Password' : 'Show Password'}
                  >
                    {showEditPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-4 border-t border-slate-800">
                <button 
                  type="button" 
                  onClick={() => setIsEditModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-sm font-semibold bg-slate-800 text-slate-300 hover:bg-slate-700 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="px-4 py-2 rounded-xl text-sm font-semibold bg-blue-600 text-white hover:bg-blue-500 shadow-lg shadow-blue-600/30 transition cursor-pointer"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default AgentDashboard;