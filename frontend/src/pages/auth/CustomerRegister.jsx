import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { UserPlus, ArrowRight } from 'lucide-react';
import axios from 'axios';

export default function CustomerRegister() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    address: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const customerData = {
      name: formData.name,
      email: formData.email,
      phone: formData.phone,
      password: formData.password,
      address: formData.address,
      role: 'customer'
    };

    try {
      await axios.post('http://127.0.0.1:5000/api/auth/register', customerData);

      navigate('/customer-login', { 
        state: { message: 'Registration successful! Please log in with your credentials.' } 
      });

    } catch (err) {
      console.error('Registration error details:', err);
      if (err.code === 'ERR_NETWORK') {
        setError('Cannot reach server. Ensure PostgreSQL is running and backend is listening on 127.0.0.1:5000');
      } else {
        setError(err.response?.data?.message || 'Registration failed. Email might already exist.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#040711] text-slate-200 p-6 flex justify-center items-center">
      <div className="bg-[#0a0f24] border border-slate-800 rounded-2xl p-6 md:p-8 shadow-2xl max-w-2xl w-full">
        <h2 className="text-xl font-black uppercase text-white tracking-wider mb-6 flex items-center gap-2 border-b border-slate-800 pb-4">
          <UserPlus className="w-6 h-6 text-amber-400" /> Customer Account Registration
        </h2>

        {error && (
          <div className="mb-6 bg-rose-950/50 border border-rose-800/50 rounded-xl p-4 text-xs text-rose-300">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-400 font-bold text-[10px] uppercase mb-1">Full Name *</label>
              <input
                type="text"
                placeholder="e.g. Ramesh Chandra"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full bg-[#050814] border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400"
                required
              />
            </div>
            <div>
              <label className="block text-slate-400 font-bold text-[10px] uppercase mb-1">Email Address *</label>
              <input
                type="email"
                placeholder="ramesh@gmail.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full bg-[#050814] border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400"
                required
              />
            </div>
            <div>
              <label className="block text-slate-400 font-bold text-[10px] uppercase mb-1">Phone Number *</label>
              <input
                type="tel"
                placeholder="+91 98765 43210"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="w-full bg-[#050814] border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400"
                required
              />
            </div>
            <div>
              <label className="block text-slate-400 font-bold text-[10px] uppercase mb-1">Password *</label>
              <input
                type="password"
                placeholder="Create a password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                className="w-full bg-[#050814] border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400"
                required
              />
            </div>
          </div>
          <div>
            <label className="block text-slate-400 font-bold text-[10px] uppercase mb-1">Address</label>
            <textarea
              rows="2"
              placeholder="Enter complete residence address"
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              className="w-full bg-[#050814] border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400"
            />
          </div>
          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-amber-500 hover:bg-amber-400 disabled:bg-amber-500/50 text-slate-950 font-black py-3 rounded-xl text-xs uppercase tracking-wider transition cursor-pointer shadow-lg shadow-amber-500/10 flex items-center justify-center gap-2"
          >
            {loading ? 'Registering...' : 'Register Account'} <ArrowRight className="w-4 h-4" />
          </button>
          <p className="text-center text-xs text-slate-500 mt-4">
            Already have an account? <Link to="/customer-login" className="text-amber-400 font-bold hover:underline">Log in here</Link>
          </p>
        </form>
      </div>
    </div>
  );
}