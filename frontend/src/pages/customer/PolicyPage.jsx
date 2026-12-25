import { useState, useEffect } from 'react';
import { 
  Search, Filter, Sparkles, X, LogIn, UserPlus, 
  ArrowRight, CheckCircle2, ShieldCheck, User, Calendar 
} from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import CustomerNavbar from '../../components/CustomerNavbar';

export default function PolicyPage() {
  const auth = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // Robust check for logged-in user status across different auth patterns
  const user = auth?.user || auth?.currentUser;
  const isAuthenticated = Boolean(
    user || 
    auth?.isAuthenticated || 
    localStorage.getItem('token') || 
    localStorage.getItem('user')
  );

  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Read URL query param when navigating from index page
  useEffect(() => {
    const categoryParam = searchParams.get('category');
    if (categoryParam) {
      // Capitalize first letter to match state (e.g., 'health' -> 'Health')
      const formatted = categoryParam.charAt(0).toUpperCase() + categoryParam.slice(1).toLowerCase();
      setSelectedCategory(formatted);
    }
  }, [searchParams]);

  // Modal States
  const [selectedPolicy, setSelectedPolicy] = useState(null);
  const [showLoginPrompt, setShowLoginPrompt] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    nomineeName: '',
    nomineeRelation: 'Spouse',
    tenureYears: '1',
    agreedToTerms: false
  });

  const [policies, setPolicies] = useState([]);

  useEffect(() => {
    const fetchPolicies = async () => {
      try {
        const response = await fetch('/api/policies');
        const data = await response.json();
        if (response.ok && Array.isArray(data)) {
          setPolicies(data);
        }
      } catch (err) {
        console.error('Error fetching policies:', err);
      }
    };
    fetchPolicies();
  }, []);

  const handleApplyClick = (policy) => {
    if (isAuthenticated) {
      setShowLoginPrompt(false);
      setSelectedPolicy(policy);
      setFormData({
        nomineeName: '',
        nomineeRelation: 'Spouse',
        tenureYears: '1',
        agreedToTerms: false
      });
    } else {
      setSelectedPolicy(null);
      setShowLoginPrompt(true);
    }
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!formData.nomineeName) {
      alert('Please fill in the Nominee Name.');
      return;
    }
    if (!formData.agreedToTerms) {
      alert('Please agree to the terms and conditions.');
      return;
    }

    const storedUser = JSON.parse(localStorage.getItem('user') || localStorage.getItem('loggedInUser') || '{}');
    const activeUser = user || storedUser;
    const customerName = activeUser?.name || activeUser?.username || activeUser?.email || 'Customer';
    const customerEmail = activeUser?.email || '';

    if (!customerEmail) {
      alert('Please log in with a valid customer account before applying.');
      return;
    }

    const payload = {
      applicationId: `APP-${Math.floor(100000 + Math.random() * 900000)}`,
      customerId: activeUser?.id || null,
      customerName,
      customerEmail,
      policyId: selectedPolicy.id,
      policyTitle: selectedPolicy.title,
      category: selectedPolicy.category,
      premium: selectedPolicy.premium,
      coverage: selectedPolicy.coverage,
      nomineeName: formData.nomineeName,
      nomineeRelation: formData.nomineeRelation,
      tenureYears: formData.tenureYears,
      appliedDate: new Date().toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      })
    };

    try {
      const response = await fetch('/api/claims', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await response.json();

      if (!response.ok) {
        alert(data.message || 'Failed to submit application.');
        return;
      }

      alert(`Success! Application for ${selectedPolicy.title} submitted.`);
      setSelectedPolicy(null);
      navigate('/customer-dashboard');
    } catch (err) {
      console.error('Application submission error:', err);
      alert('Unable to connect to server. Please make sure the backend is running.');
    }
  };

  const filteredPolicies = policies.filter((p) => {
    const matchesCategory = selectedCategory === 'All' || p.category === selectedCategory.toUpperCase();
    const matchesSearch = p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          p.features.some(f => f.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-[#070b19] text-white font-sans flex flex-col justify-between">
      <CustomerNavbar />

      {/* HEADER BANNER */}
      <section className="bg-gradient-to-r from-[#070b19] via-[#0c142c] to-[#070b19] px-8 py-10 border-b border-slate-800/50">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <span className="bg-amber-500/10 text-amber-400 border border-amber-500/20 text-[11px] font-black uppercase px-3 py-1 rounded-full tracking-wider inline-flex items-center gap-1.5 mb-3">
              <Sparkles className="w-3.5 h-3.5" /> EXPLORE SCHEMES 2026
            </span>
            <h1 className="text-3xl md:text-4xl font-black text-white uppercase tracking-tight">
              INSURANCE <span className="text-amber-400">POLICIES</span>
            </h1>
            <p className="text-slate-400 text-xs md:text-sm mt-2 max-w-xl leading-relaxed">
              Choose from our wide range of tailored coverage options designed to protect you, your family, and your assets in India.
            </p>
          </div>

          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
            <input
              type="text"
              placeholder="Search policies or benefits..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#0d1427]/80 border border-slate-800 rounded-full pl-10 pr-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400/80 transition"
            />
          </div>
        </div>
      </section>

      {/* POLICY CARDS LIST */}
      <main className="max-w-7xl mx-auto px-8 py-8 flex-1 w-full space-y-8">
        <div className="flex flex-wrap items-center gap-3 border-b border-slate-800/60 pb-6">
          <span className="text-xs font-bold text-slate-400 uppercase flex items-center gap-1.5 mr-2 tracking-wider">
            <Filter className="w-3.5 h-3.5" /> FILTER:
          </span>

          {['All', 'Health', 'Auto', 'Life', 'Property'].map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-6 py-2 rounded-full text-xs font-black uppercase tracking-wider transition cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/20'
                  : 'bg-[#0f172a] text-slate-400 hover:text-white border border-slate-800'
              }`}
            >
              {cat === 'All' ? 'ALL SCHEMES' : cat}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredPolicies.map((policy) => {
            const categoryKey = (policy.category || '').toUpperCase();
            const fallbackImage = `/policies/${['HEALTH', 'AUTO', 'LIFE', 'PROPERTY'].includes(categoryKey) ? categoryKey.toLowerCase() : 'health'}.svg`;
            const cardImage = policy.imageUrl && policy.imageUrl.trim() !== '' && !policy.imageUrl.endsWith('.png')
              ? policy.imageUrl
              : fallbackImage;

            return (
              <div
                key={policy.id}
                className="bg-[#0b1120] border border-slate-800/80 hover:border-amber-500/40 rounded-2xl overflow-hidden flex flex-col justify-between transition duration-300 group shadow-xl"
              >
                <div>
                  {/* POLICY IMAGE SECTION */}
                  <div className="relative h-44 w-full bg-[#060a17] overflow-hidden border-b border-slate-800/80">
                    <img
                      src={cardImage}
                      alt={policy.title}
                      onError={(e) => {
                        if (!e.currentTarget.src.endsWith(fallbackImage)) {
                          e.currentTarget.src = fallbackImage;
                        }
                      }}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0b1120] via-[#0b1120]/20 to-transparent" />
                    <div className="absolute top-3 left-3 right-3 flex justify-between items-center gap-2">
                      <span className="text-[10px] font-black uppercase bg-[#070b19]/85 backdrop-blur-sm text-slate-200 px-3 py-1 rounded-md border border-slate-700/70">
                        {policy.category}
                      </span>
                      <span className={`text-[10px] font-black uppercase px-2.5 py-1 rounded-md border backdrop-blur-sm ${policy.badgeColor}`}>
                        {policy.badge}
                      </span>
                    </div>
                  </div>

                  <div className="p-6 pb-0">
                    <h3 className="text-xl font-bold text-white group-hover:text-amber-400 transition">
                      {policy.title}
                    </h3>
                    <p className="text-[11px] text-slate-500 mt-1">ID: {policy.id}</p>

                    <div className="bg-[#060a17] p-4 rounded-xl my-5 border border-slate-800/80 flex justify-between items-center">
                      <div>
                        <p className="text-[10px] font-bold uppercase text-slate-500 tracking-wider">MONTHLY PREMIUM</p>
                        <p className="text-2xl font-black text-amber-400 mt-0.5">{policy.premium}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-[10px] font-bold uppercase text-slate-500 tracking-wider">SUM INSURED</p>
                        <p className="text-lg font-bold text-white mt-0.5">{policy.coverage}</p>
                      </div>
                    </div>

                    <ul className="space-y-2.5 mb-6">
                      {policy.features.map((feature, i) => (
                        <li key={i} className="flex items-center gap-2.5 text-xs text-slate-300">
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="px-6 pb-6">
                  <button
                    onClick={() => handleApplyClick(policy)}
                    className="w-full bg-[#111c35] hover:bg-amber-500 hover:text-slate-950 text-white font-bold py-3 rounded-xl transition flex items-center justify-center gap-2 text-xs uppercase tracking-wider border border-slate-800 hover:border-amber-500 cursor-pointer"
                  >
                    Apply Scheme <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </main>

      {/* LOGIN MODAL */}
      {!isAuthenticated && showLoginPrompt && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#0c142c] border border-slate-800 rounded-2xl max-w-sm w-full p-6 text-center space-y-4 relative shadow-2xl">
            <button
              onClick={() => setShowLoginPrompt(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="w-12 h-12 bg-amber-500/10 text-amber-400 rounded-full flex items-center justify-center mx-auto border border-amber-500/20">
              <LogIn className="w-6 h-6" />
            </div>

            <h3 className="text-xl font-black text-white uppercase tracking-tight">Login Required</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Please log in or register a customer account to select and apply for this scheme.
            </p>

            <div className="space-y-2 pt-2">
              <button
                onClick={() => navigate('/customer-login')}
                className="w-full bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold py-2.5 rounded-xl transition text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer"
              >
                <LogIn className="w-4 h-4" /> Log In
              </button>
              <button
                onClick={() => navigate('/customer-register')}
                className="w-full bg-[#111c35] hover:bg-slate-800 text-white font-bold py-2.5 rounded-xl transition text-xs uppercase tracking-wider flex items-center justify-center gap-2 border border-slate-700 cursor-pointer"
              >
                <UserPlus className="w-4 h-4" /> Register New Account
              </button>
            </div>
          </div>
        </div>
      )}

      {/* APPLICATION FORM MODAL */}
      {selectedPolicy && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#0c142c] border border-slate-800 rounded-2xl max-w-lg w-full p-6 space-y-5 relative shadow-2xl my-8">
            <button
              onClick={() => setSelectedPolicy(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div>
              <span className="text-[10px] font-bold uppercase bg-amber-500/10 text-amber-400 px-2.5 py-1 rounded border border-amber-500/20">
                {selectedPolicy.category} Scheme Application
              </span>
              <h2 className="text-2xl font-black text-white mt-2">{selectedPolicy.title}</h2>
              <p className="text-xs text-slate-400 mt-1">
                Complete the details below to complete your enrollment.
              </p>
            </div>

            <div className="bg-[#060a17] p-4 rounded-xl border border-slate-800 flex justify-between items-center text-xs">
              <div>
                <p className="text-slate-500 uppercase font-bold text-[10px]">Monthly Premium</p>
                <p className="text-amber-400 font-black text-base">{selectedPolicy.premium}</p>
              </div>
              <div className="text-right">
                <p className="text-slate-500 uppercase font-bold text-[10px]">Sum Insured</p>
                <p className="text-white font-bold text-base">{selectedPolicy.coverage}</p>
              </div>
            </div>

            <form onSubmit={handleFormSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-400 uppercase font-bold text-[10px] mb-1">
                  Applicant Name
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    disabled
                    value={user?.name || user?.email || 'Logged In Customer'}
                    className="w-full bg-[#070b19] border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-slate-400 cursor-not-allowed"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-400 uppercase font-bold text-[10px] mb-1">
                    Nominee Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Enter nominee name"
                    value={formData.nomineeName}
                    onChange={(e) => setFormData({ ...formData, nomineeName: e.target.value })}
                    className="w-full bg-[#0d1427] border border-slate-800 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-amber-400"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 uppercase font-bold text-[10px] mb-1">
                    Nominee Relationship *
                  </label>
                  <select
                    value={formData.nomineeRelation}
                    onChange={(e) => setFormData({ ...formData, nomineeRelation: e.target.value })}
                    className="w-full bg-[#0d1427] border border-slate-800 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-amber-400"
                  >
                    <option value="Spouse">Spouse</option>
                    <option value="Parent">Parent</option>
                    <option value="Child">Child</option>
                    <option value="Sibling">Sibling</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-400 uppercase font-bold text-[10px] mb-1">
                  Policy Tenure
                </label>
                <div className="relative">
                  <Calendar className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
                  <select
                    value={formData.tenureYears}
                    onChange={(e) => setFormData({ ...formData, tenureYears: e.target.value })}
                    className="w-full bg-[#0d1427] border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-white focus:outline-none focus:border-amber-400"
                  >
                    <option value="1">1 Year Plan</option>
                    <option value="2">2 Years Plan (5% Discount)</option>
                    <option value="3">3 Years Plan (10% Discount)</option>
                  </select>
                </div>
              </div>

              <div className="flex items-start gap-2 pt-1">
                <input
                  type="checkbox"
                  id="terms"
                  checked={formData.agreedToTerms}
                  onChange={(e) => setFormData({ ...formData, agreedToTerms: e.target.checked })}
                  className="mt-0.5 rounded border-slate-800 text-amber-500 focus:ring-amber-400 cursor-pointer"
                />
                <label htmlFor="terms" className="text-[11px] text-slate-400 cursor-pointer">
                  I declare that the information provided above is true and agree to the policy terms and conditions.
                </label>
              </div>

              <button
                type="submit"
                className="w-full bg-amber-500 hover:bg-amber-400 text-slate-950 font-black py-3 rounded-xl transition text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer mt-2"
              >
                <ShieldCheck className="w-4 h-4" /> Submit Application
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}