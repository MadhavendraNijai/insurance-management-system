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
  UserCheck
} from 'lucide-react';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('Customers');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [notification, setNotification] = useState('');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '', phone: '', password: '', role: 'Senior Underwriter' });

  // Live data states from PostgreSQL tables
  const [customers, setCustomers] = useState([]);
  const [agents, setAgents] = useState([]);
  const [employees, setEmployees] = useState([]);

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
  }, [navigate]);

  const fetchCustomers = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/admin/customers', {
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
      const response = await fetch('http://localhost:5000/api/admin/agents', {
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
      const response = await fetch('http://localhost:5000/api/admin/employees', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (response.ok) setEmployees(data);
    } catch (error) {
      console.error('Failed to fetch employees:', error);
    }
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
    
    if (activeTab === 'Customers') endpoint = 'http://localhost:5000/api/admin/customers';
    else if (activeTab === 'Agents') endpoint = 'http://localhost:5000/api/admin/agents';
    else if (activeTab === 'Employees') endpoint = 'http://localhost:5000/api/admin/employees';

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
      const response = await fetch('http://localhost:5000/api/admin/reset-password-link', {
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
    { name: 'Claims', icon: FileCheck, badge: '5' },
    { name: 'Policy', icon: ShieldCheck },
  ];

  return (
    <div className="flex h-screen bg-slate-950 text-slate-100 font-sans relative">
      
      {/* SIDEBAR */}
      <aside className={`${isSidebarOpen ? 'w-64' : 'w-20'} bg-slate-900 border-r border-slate-800 transition-all duration-300 flex flex-col justify-between z-20`}>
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
            <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition">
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
                  onClick={() => setActiveTab(item.name)}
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
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 bg-slate-900/50 border-b border-slate-800 flex items-center justify-between px-6 backdrop-blur-md">
          <div className="flex items-center gap-4 w-96">
            <div className="relative w-full">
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
          <div className="flex items-center gap-3">
            <button className="relative p-2 rounded-lg bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700 transition">
              <Bell size={18} />
              <span className="absolute top-1 right-1 w-2 h-2 bg-blue-500 rounded-full animate-pulse"></span>
            </button>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-6 space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-white">{activeTab}</h1>
              <p className="text-sm text-slate-400">
                {activeTab === 'Agents' ? 'Manage authorized insurance agents who have access to the Agent Dashboard.' : 'Manage records and profiles.'}
              </p>
            </div>
            {['Customers', 'Agents', 'Employees'].includes(activeTab) && (
              <button 
                onClick={() => setIsModalOpen(true)}
                className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg text-sm font-medium transition shadow-lg shadow-blue-600/20 flex items-center gap-2 cursor-pointer"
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
          {activeTab === 'Customers' && (
            <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-xl">
              <table className="w-full text-left text-sm text-slate-300">
                <thead className="bg-slate-950/60 text-slate-400 uppercase text-xs border-b border-slate-800">
                  <tr>
                    <th className="py-3.5 px-4">ID</th>
                    <th className="py-3.5 px-4">Name</th>
                    <th className="py-3.5 px-4">Email</th>
                    <th className="py-3.5 px-4">Password Link</th>
                    <th className="py-3.5 px-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {filteredCustomers.map(cust => (
                    <tr key={cust.id} className="hover:bg-slate-800/40">
                      <td className="py-4 px-4 font-mono text-blue-400">CUST-{cust.id}</td>
                      <td className="py-4 px-4 font-semibold text-white">{cust.name}</td>
                      <td className="py-4 px-4 text-xs text-slate-300">{cust.email}</td>
                      <td className="py-4 px-4"><button onClick={() => handleSendResetLink(cust.email, cust.name)} className="text-xs text-blue-400 hover:underline"><KeyRound size={12} className="inline" /> Send Link</button></td>
                      <td className="py-4 px-4 text-emerald-400 text-xs"><CheckCircle size={12} className="inline mr-1" /> Active</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'Agents' && (
            <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-xl">
              <table className="w-full text-left text-sm text-slate-300">
                <thead className="bg-slate-950/60 text-slate-400 uppercase text-xs border-b border-slate-800">
                  <tr>
                    <th className="py-3.5 px-4">Agent ID</th>
                    <th className="py-3.5 px-4">Name</th>
                    <th className="py-3.5 px-4">Email</th>
                    <th className="py-3.5 px-4">Phone</th>
                    <th className="py-3.5 px-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {filteredAgents.length > 0 ? filteredAgents.map(agent => (
                    <tr key={agent.id} className="hover:bg-slate-800/40">
                      <td className="py-4 px-4 font-mono text-blue-400">AGNT-{agent.id}</td>
                      <td className="py-4 px-4 font-semibold text-white">{agent.name}</td>
                      <td className="py-4 px-4 text-xs text-slate-300">{agent.email}</td>
                      <td className="py-4 px-4 text-xs text-slate-300">{agent.phone || 'N/A'}</td>
                      <td className="py-4 px-4 text-emerald-400 text-xs"><CheckCircle size={12} className="inline mr-1" /> Active</td>
                    </tr>
                  )) : (
                    <tr><td colSpan="5" className="text-center py-8 text-slate-500">No agents found. Click "Add Agent" to register one.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'Employees' && (
            <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-xl">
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
                      <td className="py-4 px-4 font-mono text-blue-400">EMP-{emp.id}</td>
                      <td className="py-4 px-4 font-semibold text-white">{emp.name}</td>
                      <td className="py-4 px-4 text-xs text-slate-300">{emp.email}</td>
                      <td className="py-4 px-4 text-center"><span className="bg-slate-800 px-2.5 py-1 rounded-full text-xs text-purple-300">{emp.role}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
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

    </div>
  );
};

export default AdminDashboard;