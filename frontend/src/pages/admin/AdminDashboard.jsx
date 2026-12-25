import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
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
  Plus,
  CheckCircle,
  KeyRound,
  Send,
  Briefcase,
  UserCheck,
  Edit,
  Trash2,
  Eye,
  EyeOff
} from 'lucide-react';
import ClaimsManagementPanel from '../../components/ClaimsManagementPanel';
import DashboardAnalyticsPanel from '../../components/DashboardAnalyticsPanel';
import PolicyManagementPanel from '../../components/PolicyManagementPanel';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('Dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(() => (typeof window !== 'undefined' ? window.innerWidth >= 768 : true));
  const [searchTerm, setSearchTerm] = useState('');
  const [notification, setNotification] = useState('');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '', phone: '', password: '', role: 'Senior Underwriter' });
  const [isEditCustomerModalOpen, setIsEditCustomerModalOpen] = useState(false);
  const [editCustomerData, setEditCustomerData] = useState({ id: '', name: '', email: '', phone: '', status: 'Active', password: '' });
  const [visibleCustomerPasswords, setVisibleCustomerPasswords] = useState({});
  const [showEditCustomerPassword, setShowEditCustomerPassword] = useState(false);
  const [isEditAgentModalOpen, setIsEditAgentModalOpen] = useState(false);
  const [editAgentData, setEditAgentData] = useState({ id: '', name: '', email: '', phone: '', status: 'Active', password: '' });
  const [visibleAgentPasswords, setVisibleAgentPasswords] = useState({});
  const [showEditAgentPassword, setShowEditAgentPassword] = useState(false);

  // Live data states from PostgreSQL tables
  const [customers, setCustomers] = useState([]);
  const [agents, setAgents] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [claims, setClaims] = useState([]);
  const [claimsLoading, setClaimsLoading] = useState(true);
  const [policies, setPolicies] = useState([]);
  const [policiesLoading, setPoliciesLoading] = useState(true);

  // ==========================================
  // SECURITY CHECK & INITIAL DATA FETCH
  // ==========================================
  useEffect(() => {
    const token = localStorage.getItem('token');
    const userRole = localStorage.getItem('role');

    if (!token || userRole !== 'admin') {
      localStorage.clear();
      navigate('/admin-login');
      return;
    }

    fetchCustomers();
    fetchAgents();
    fetchEmployees();
    fetchClaims();
    fetchPolicies();
  }, [navigate]);

  const fetchCustomers = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/admin/customers', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (response.ok) setCustomers(data);
    } catch (error) {
      console.error('Failed to fetch customers:', error);
    }
  };

  const fetchAgents = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/admin/agents', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (response.ok) setAgents(data);
    } catch (error) {
      console.error('Failed to fetch agents:', error);
    }
  };

  const fetchEmployees = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/admin/employees', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (response.ok) setEmployees(data);
    } catch (error) {
      console.error('Failed to fetch employees:', error);
    }
  };

  const fetchClaims = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/claims', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (response.ok && Array.isArray(data)) setClaims(data);
    } catch (error) {
      console.error('Failed to fetch claims:', error);
    } finally {
      setClaimsLoading(false);
    }
  };

  const fetchPolicies = async () => {
    try {
      const response = await fetch('/api/policies');
      const data = await response.json();
      if (response.ok && Array.isArray(data)) setPolicies(data);
    } catch (error) {
      console.error('Failed to fetch policies:', error);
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

  // Handle Logout
  const handleLogout = () => {
    localStorage.clear();
    navigate('/admin-login');
  };

  // Handle Form Submission for Adding Records
  const handleAddSubmit = async (e) => {
    e.preventDefault();
    let endpoint = '';
    const token = localStorage.getItem('token');
    
    if (activeTab === 'Customers') endpoint = '/api/admin/customers';
    else if (activeTab === 'Agents') endpoint = '/api/admin/agents';
    else if (activeTab === 'Employees') endpoint = '/api/admin/employees';

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });
      const data = await response.json();

      if (response.ok) {
        setNotification(data.message);
        setIsModalOpen(false);
        setFormData({ name: '', email: '', phone: '', password: '', role: 'Senior Underwriter' });
        if (activeTab === 'Customers') fetchCustomers();
        else if (activeTab === 'Agents') fetchAgents();
        else if (activeTab === 'Employees') fetchEmployees();
      } else {
        alert(data.message || 'Failed to add record.');
      }
    } catch (err) {
      console.error('Network error:', err);
      alert('Server error while saving.');
    }
    setTimeout(() => setNotification(''), 4000);
  };

  const handleSendResetLink = async (email, name) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/admin/reset-password-link', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ email })
      });
      const data = await response.json();
      if (response.ok) {
        setNotification(`Password reset link sent successfully to ${name} (${email})`);
      } else {
        setNotification(data.message || 'Failed to send reset link.');
      }
    } catch (err) {
      setNotification('Network error while connecting to server.');
    }
    setTimeout(() => setNotification(''), 4000);
  };

  const toggleCustomerPasswordVisibility = (custId) => {
    setVisibleCustomerPasswords((prev) => ({
      ...prev,
      [custId]: !prev[custId]
    }));
  };

  const openEditCustomerModal = (cust) => {
    setEditCustomerData({
      id: cust.id,
      name: cust.name || '',
      email: cust.email || '',
      phone: cust.phone || '',
      status: cust.status || 'Active',
      password: cust.password || ''
    });
    setShowEditCustomerPassword(false);
    setIsEditCustomerModalOpen(true);
  };

  const handleEditCustomerSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/admin/customers/${editCustomerData.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(editCustomerData)
      });
      const data = await response.json();
      if (response.ok) {
        setCustomers((prev) =>
          prev.map((c) => (c.id === editCustomerData.id ? data.customer : c))
        );
        setNotification(data.message);
        setIsEditCustomerModalOpen(false);
      } else {
        alert(data.message || 'Failed to update customer.');
      }
    } catch (err) {
      console.error('Error updating customer:', err);
      alert('Server error while updating customer.');
    }
    setTimeout(() => setNotification(''), 4000);
  };

  const handleDeleteCustomer = async (id, name) => {
    if (!window.confirm(`Are you sure you want to delete customer "${name}"?`)) return;
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/admin/customers/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();
      if (response.ok) {
        setCustomers((prev) => prev.filter((c) => c.id !== id));
        setNotification(data.message);
      } else {
        alert(data.message || 'Failed to delete customer.');
      }
    } catch (err) {
      console.error('Error deleting customer:', err);
      alert('Server error while deleting customer.');
    }
    setTimeout(() => setNotification(''), 4000);
  };

  const toggleAgentPasswordVisibility = (agentId) => {
    setVisibleAgentPasswords((prev) => ({
      ...prev,
      [agentId]: !prev[agentId]
    }));
  };

  const openEditAgentModal = (agent) => {
    setEditAgentData({
      id: agent.id,
      name: agent.name || '',
      email: agent.email || '',
      phone: agent.phone || '',
      status: agent.status || 'Active',
      password: agent.password || ''
    });
    setShowEditAgentPassword(false);
    setIsEditAgentModalOpen(true);
  };

  const handleEditAgentSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/admin/agents/${editAgentData.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(editAgentData)
      });
      const data = await response.json();
      if (response.ok) {
        setAgents((prev) =>
          prev.map((a) => (a.id === editAgentData.id ? data.agent : a))
        );
        setNotification(data.message);
        setIsEditAgentModalOpen(false);
      } else {
        alert(data.message || 'Failed to update agent.');
      }
    } catch (err) {
      console.error('Error updating agent:', err);
      alert('Server error while updating agent.');
    }
    setTimeout(() => setNotification(''), 4000);
  };

  const handleDeleteAgent = async (id, name) => {
    if (!window.confirm(`Are you sure you want to delete agent "${name}"?`)) return;
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/admin/agents/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();
      if (response.ok) {
        setAgents((prev) => prev.filter((a) => a.id !== id));
        setNotification(data.message);
      } else {
        alert(data.message || 'Failed to delete agent.');
      }
    } catch (err) {
      console.error('Error deleting agent:', err);
      alert('Server error while deleting agent.');
    }
    setTimeout(() => setNotification(''), 4000);
  };

  // Search filters
  const filteredCustomers = customers.filter(cust => 
    cust.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    cust.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredAgents = agents.filter(agent => 
    agent.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    agent.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredEmployees = employees.filter(emp => 
    emp.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    emp.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const navItems = [
    { name: 'Dashboard', icon: LayoutDashboard },
    { name: 'Customers', icon: Users, badge: customers.length.toString() },
    { name: 'Agents', icon: UserCheck, badge: agents.length.toString() },
    { name: 'Employees', icon: Briefcase, badge: employees.length.toString() },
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
              {isSidebarOpen && (
                <span className="font-bold text-lg tracking-wider text-white">
                  POLICY<span className="text-blue-500">NEST</span>
                </span>
              )}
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
              AG
            </div>
            {isSidebarOpen && (
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-white truncate">Admin Portal</p>
                <p className="text-xs text-slate-400 truncate">admin@policynest.com</p>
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
                placeholder="Search records by name, email..."
                className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-10 pr-4 py-2 text-sm text-slate-200 focus:outline-none focus:border-blue-500 transition"
              />
            </div>
          </div>
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button className="relative p-2 rounded-lg bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700 transition">
              <Bell size={18} />
              <span className="absolute top-1 right-1 w-2 h-2 bg-blue-500 rounded-full animate-pulse"></span>
            </button>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-white">{activeTab}</h1>
              <p className="text-xs sm:text-sm text-slate-400">
                {activeTab === 'Agents' ? 'Manage authorized insurance agents who have access to the Agent Dashboard.' : 'Manage records and profiles.'}
              </p>
            </div>
            {['Customers', 'Agents', 'Employees'].includes(activeTab) && (
              <button 
                onClick={() => setIsModalOpen(true)}
                className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg text-sm font-medium transition shadow-lg shadow-blue-600/20 flex items-center justify-center gap-2 cursor-pointer w-full sm:w-auto"
              >
                <Plus size={16} /> Add {activeTab.slice(0, -1)}
              </button>
            )}
          </div>

          {notification && (
            <div className="p-3 bg-blue-900/50 border border-blue-500/40 text-blue-200 text-sm rounded-lg flex items-center gap-2">
              <Send size={16} className="text-blue-400" />
              {notification}
            </div>
          )}

          {/* TABLES RENDERING */}
          {activeTab === 'Dashboard' && (
            <DashboardAnalyticsPanel
              role="admin"
              customers={customers}
              claims={claims}
              agents={agents}
              employees={employees}
            />
          )}

          {activeTab === 'Customers' && (
            <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-xl">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-slate-300">
                  <thead className="bg-slate-950/60 text-slate-400 uppercase text-xs border-b border-slate-800">
                    <tr>
                      <th className="py-3.5 px-4">ID</th>
                      <th className="py-3.5 px-4">Name</th>
                      <th className="py-3.5 px-4">Email</th>
                      <th className="py-3.5 px-4">Phone</th>
                      <th className="py-3.5 px-4">Password</th>
                      <th className="py-3.5 px-4">Password Link</th>
                      <th className="py-3.5 px-4">Status</th>
                      <th className="py-3.5 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {filteredCustomers.length > 0 ? filteredCustomers.map(cust => {
                      const isCustPwVisible = Boolean(visibleCustomerPasswords[cust.id]);
                      return (
                        <tr key={cust.id} className="hover:bg-slate-800/40">
                          <td className="py-4 px-4 font-mono text-blue-400 whitespace-nowrap">CUST-{cust.id}</td>
                          <td className="py-4 px-4 font-semibold text-white">{cust.name}</td>
                          <td className="py-4 px-4 text-xs text-slate-300">{cust.email}</td>
                          <td className="py-4 px-4 text-xs text-slate-300">{cust.phone || 'N/A'}</td>
                          <td className="py-4 px-4 text-xs">
                            <div className="flex items-center gap-2">
                              <span className="font-mono text-slate-200">
                                {cust.password ? (isCustPwVisible ? cust.password : '••••••••') : 'Not saved'}
                              </span>
                              {cust.password && (
                                <button
                                  type="button"
                                  onClick={() => toggleCustomerPasswordVisibility(cust.id)}
                                  className="p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-blue-400 transition cursor-pointer"
                                  title={isCustPwVisible ? 'Hide Password' : 'Show Password'}
                                >
                                  {isCustPwVisible ? <EyeOff size={14} /> : <Eye size={14} />}
                                </button>
                              )}
                            </div>
                          </td>
                          <td className="py-4 px-4">
                            <button onClick={() => handleSendResetLink(cust.email, cust.name)} className="text-xs text-blue-400 hover:underline cursor-pointer">
                              <KeyRound size={12} className="inline" /> Send Link
                            </button>
                          </td>
                          <td className="py-4 px-4 text-xs">
                            <span className={cust.status === 'Inactive' ? 'text-rose-400' : 'text-emerald-400'}>
                              <CheckCircle size={12} className="inline mr-1" /> {cust.status || 'Active'}
                            </span>
                          </td>
                          <td className="py-4 px-4 text-right space-x-2 whitespace-nowrap">
                            <button
                              onClick={() => openEditCustomerModal(cust)}
                              className="p-1.5 rounded-lg bg-slate-800 hover:bg-blue-600 text-slate-300 hover:text-white transition cursor-pointer"
                              title="Edit Customer & Password"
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
                      );
                    }) : (
                      <tr>
                        <td colSpan="8" className="text-center py-8 text-slate-500">
                          No customers found matching "{searchTerm}"
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'Agents' && (
            <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-xl">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-slate-300">
                  <thead className="bg-slate-950/60 text-slate-400 uppercase text-xs border-b border-slate-800">
                    <tr>
                      <th className="py-3.5 px-4">Agent ID</th>
                      <th className="py-3.5 px-4">Name</th>
                      <th className="py-3.5 px-4">Email</th>
                      <th className="py-3.5 px-4">Phone</th>
                      <th className="py-3.5 px-4">Password</th>
                      <th className="py-3.5 px-4">Status</th>
                      <th className="py-3.5 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {filteredAgents.length > 0 ? filteredAgents.map(agent => {
                      const isVisible = Boolean(visibleAgentPasswords[agent.id]);
                      return (
                        <tr key={agent.id} className="hover:bg-slate-800/40">
                          <td className="py-4 px-4 font-mono text-blue-400 whitespace-nowrap">AGNT-{agent.id}</td>
                          <td className="py-4 px-4 font-semibold text-white">{agent.name}</td>
                          <td className="py-4 px-4 text-xs text-slate-300">{agent.email}</td>
                          <td className="py-4 px-4 text-xs text-slate-300">{agent.phone || 'N/A'}</td>
                          <td className="py-4 px-4 text-xs">
                            <div className="flex items-center gap-2">
                              <span className="font-mono text-slate-200">
                                {agent.password ? (isVisible ? agent.password : '••••••••') : 'Not saved'}
                              </span>
                              {agent.password && (
                                <button
                                  type="button"
                                  onClick={() => toggleAgentPasswordVisibility(agent.id)}
                                  className="p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-blue-400 transition cursor-pointer"
                                  title={isVisible ? 'Hide Password' : 'Show Password'}
                                >
                                  {isVisible ? <EyeOff size={14} /> : <Eye size={14} />}
                                </button>
                              )}
                            </div>
                          </td>
                          <td className="py-4 px-4 text-xs">
                            <span className={agent.status === 'Inactive' ? 'text-rose-400' : 'text-emerald-400'}>
                              <CheckCircle size={12} className="inline mr-1" /> {agent.status || 'Active'}
                            </span>
                          </td>
                          <td className="py-4 px-4 text-right space-x-2 whitespace-nowrap">
                            <button
                              onClick={() => openEditAgentModal(agent)}
                              className="p-1.5 rounded-lg bg-slate-800 hover:bg-blue-600 text-slate-300 hover:text-white transition cursor-pointer"
                              title="Edit Agent & Password"
                            >
                              <Edit size={15} />
                            </button>
                            <button
                              onClick={() => handleDeleteAgent(agent.id, agent.name)}
                              className="p-1.5 rounded-lg bg-slate-800 hover:bg-red-600 text-slate-300 hover:text-white transition cursor-pointer"
                              title="Delete Agent"
                            >
                              <Trash2 size={15} />
                            </button>
                          </td>
                        </tr>
                      );
                    }) : (
                      <tr><td colSpan="7" className="text-center py-8 text-slate-500">No agents found. Click "Add Agent" to register one.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'Employees' && (
            <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-xl">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-slate-300">
                  <thead className="bg-slate-950/60 text-slate-400 uppercase text-xs border-b border-slate-800">
                    <tr>
                      <th className="py-3.5 px-4">Employee ID</th>
                      <th className="py-3.5 px-4">Name</th>
                      <th className="py-3.5 px-4">Email</th>
                      <th className="py-3.5 px-4 text-center">Role</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {filteredEmployees.map(emp => (
                      <tr key={emp.id} className="hover:bg-slate-800/40">
                        <td className="py-4 px-4 font-mono text-blue-400 whitespace-nowrap">EMP-{emp.id}</td>
                        <td className="py-4 px-4 font-semibold text-white whitespace-nowrap">{emp.name}</td>
                        <td className="py-4 px-4 text-xs text-slate-300">{emp.email}</td>
                        <td className="py-4 px-4 text-center"><span className="bg-slate-800 px-2.5 py-1 rounded-full text-xs text-purple-300">{emp.role}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'Claims' && (
            <ClaimsManagementPanel
              claims={claims}
              loading={claimsLoading}
              searchTerm={searchTerm}
              actorRole="admin"
              actorName="Admin Portal"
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
              canManage={true}
              onPoliciesChanged={setPolicies}
              onNotify={(msg) => {
                setNotification(msg);
                setTimeout(() => setNotification(''), 4000);
              }}
            />
          )}
        </main>
      </div>

      {/* POPUP MODAL FORM TO ADD NEW RECORD */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 border border-slate-800 w-full max-w-md rounded-2xl shadow-2xl overflow-hidden animate-fade-in">
            <div className="flex justify-between items-center px-6 py-4 border-b border-slate-800">
              <h3 className="font-bold text-lg text-white">Add New {activeTab.slice(0, -1)}</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white"><X size={20} /></button>
            </div>
            
            <form onSubmit={handleAddSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Full Name</label>
                <input 
                  type="text" required 
                  value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})}
                  placeholder="e.g. John Doe"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Email Address</label>
                <input 
                  type="email" required 
                  value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})}
                  placeholder="e.g. john@policynest.com"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Phone Number</label>
                <input 
                  type="text" 
                  value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value})}
                  placeholder="e.g. 9876543210"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Temporary Password</label>
                <input 
                  type="password" required 
                  value={formData.password} onChange={(e) => setFormData({...formData, password: e.target.value})}
                  placeholder="••••••••"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
                />
              </div>

              {activeTab === 'Employees' && (
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">Staff Designation / Role</label>
                  <input 
                    type="text" 
                    value={formData.role} onChange={(e) => setFormData({...formData, role: e.target.value})}
                    placeholder="e.g. Senior Underwriter"
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
                  />
                </div>
              )}

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-800">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 rounded-lg text-sm text-slate-400 hover:bg-slate-800 transition">Cancel</button>
                <button type="submit" className="bg-blue-600 hover:bg-blue-500 text-white px-5 py-2 rounded-lg text-sm font-medium transition shadow-lg shadow-blue-600/20">Save Record</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT CUSTOMER MODAL */}
      {isEditCustomerModalOpen && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 border border-slate-800 w-full max-w-md rounded-2xl shadow-2xl overflow-hidden">
            <div className="flex justify-between items-center px-6 py-4 border-b border-slate-800">
              <h3 className="font-bold text-lg text-white">Edit Customer (CUST-{editCustomerData.id})</h3>
              <button onClick={() => setIsEditCustomerModalOpen(false)} className="text-slate-400 hover:text-white cursor-pointer">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleEditCustomerSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={editCustomerData.name}
                  onChange={(e) => setEditCustomerData({ ...editCustomerData, name: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  value={editCustomerData.email}
                  onChange={(e) => setEditCustomerData({ ...editCustomerData, email: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Phone Number</label>
                <input
                  type="text"
                  value={editCustomerData.phone}
                  onChange={(e) => setEditCustomerData({ ...editCustomerData, phone: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Status</label>
                <select
                  value={editCustomerData.status}
                  onChange={(e) => setEditCustomerData({ ...editCustomerData, status: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Customer Password</label>
                <div className="relative">
                  <input
                    type={showEditCustomerPassword ? 'text' : 'password'}
                    value={editCustomerData.password}
                    onChange={(e) => setEditCustomerData({ ...editCustomerData, password: e.target.value })}
                    placeholder="Leave blank to keep existing password"
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-3 pr-10 py-2 text-sm text-white font-mono focus:outline-none focus:border-blue-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowEditCustomerPassword((prev) => !prev)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-blue-400 cursor-pointer"
                    title={showEditCustomerPassword ? 'Hide Password' : 'Show Password'}
                  >
                    {showEditCustomerPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsEditCustomerModalOpen(false)}
                  className="px-4 py-2 rounded-lg text-sm text-slate-400 hover:bg-slate-800 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-blue-600 hover:bg-blue-500 text-white px-5 py-2 rounded-lg text-sm font-medium transition shadow-lg shadow-blue-600/20 cursor-pointer"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT AGENT MODAL */}
      {isEditAgentModalOpen && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 border border-slate-800 w-full max-w-md rounded-2xl shadow-2xl overflow-hidden">
            <div className="flex justify-between items-center px-6 py-4 border-b border-slate-800">
              <h3 className="font-bold text-lg text-white">Edit Agent (AGNT-{editAgentData.id})</h3>
              <button onClick={() => setIsEditAgentModalOpen(false)} className="text-slate-400 hover:text-white cursor-pointer">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleEditAgentSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={editAgentData.name}
                  onChange={(e) => setEditAgentData({ ...editAgentData, name: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  value={editAgentData.email}
                  onChange={(e) => setEditAgentData({ ...editAgentData, email: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Phone Number</label>
                <input
                  type="text"
                  value={editAgentData.phone}
                  onChange={(e) => setEditAgentData({ ...editAgentData, phone: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Status</label>
                <select
                  value={editAgentData.status}
                  onChange={(e) => setEditAgentData({ ...editAgentData, status: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Agent Password</label>
                <div className="relative">
                  <input
                    type={showEditAgentPassword ? 'text' : 'password'}
                    value={editAgentData.password}
                    onChange={(e) => setEditAgentData({ ...editAgentData, password: e.target.value })}
                    placeholder="Leave blank to keep existing password"
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-3 pr-10 py-2 text-sm text-white font-mono focus:outline-none focus:border-blue-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowEditAgentPassword((prev) => !prev)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-blue-400 cursor-pointer"
                    title={showEditAgentPassword ? 'Hide Password' : 'Show Password'}
                  >
                    {showEditAgentPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsEditAgentModalOpen(false)}
                  className="px-4 py-2 rounded-lg text-sm text-slate-400 hover:bg-slate-800 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-blue-600 hover:bg-blue-500 text-white px-5 py-2 rounded-lg text-sm font-medium transition shadow-lg shadow-blue-600/20 cursor-pointer"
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

export default AdminDashboard;