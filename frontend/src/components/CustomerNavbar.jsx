import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { LogOut, User, LayoutDashboard, Shield, Home, Info, Phone, UserPlus, LogIn, Menu, X } from 'lucide-react';

export default function CustomerNavbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const [user, setUser] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Sync user state from localStorage
  const checkUser = () => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (e) {
        console.error('Error parsing user session:', e);
        setUser(null);
      }
    } else {
      setUser(null);
    }
  };

  useEffect(() => {
    checkUser();

    // Listen for storage changes across tabs & custom auth events in the same tab
    window.addEventListener('storage', checkUser);
    window.addEventListener('userLoggedIn', checkUser);
    window.addEventListener('userLoggedOut', checkUser);

    return () => {
      window.removeEventListener('storage', checkUser);
      window.removeEventListener('userLoggedIn', checkUser);
      window.removeEventListener('userLoggedOut', checkUser);
    };
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    setUser(null);

    // Notify other components of logout
    window.dispatchEvent(new Event('userLoggedOut'));
    navigate('/customer-login');
  };

  // Close mobile menu on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  // Helper to highlight active page link
  const isActive = (path) => location.pathname === path;

  return (
    <nav className="border-b border-slate-800/80 bg-[#070b19]/90 backdrop-blur sticky top-0 z-50">
      <div className="px-4 sm:px-6 md:px-8 py-3.5 md:py-4 flex items-center justify-between gap-3">
        {/* 1. BRAND LOGO */}
        <Link to="/" className="flex items-center gap-2.5 sm:gap-3 group shrink-0">
          <div className="w-9 h-9 sm:w-10 sm:h-10 bg-amber-500 rounded-full flex items-center justify-center text-slate-950 font-black text-lg sm:text-xl shadow-lg shadow-amber-500/20 group-hover:scale-105 transition-transform">
            P
          </div>
          <span className="text-lg sm:text-2xl font-black tracking-wider text-white">POLICYNEST</span>
        </Link>

      {/* 2. NAVIGATION LINKS */}
      <div className="hidden md:flex items-center gap-7 text-xs lg:text-sm font-bold tracking-wide uppercase">
        {/* HOME */}
        <Link
          to="/"
          className={`flex items-center gap-1.5 transition ${
            isActive('/')
              ? 'text-amber-400 border-b-2 border-amber-400 pb-1'
              : 'text-slate-300 hover:text-amber-400'
          }`}
        >
          <Home className="w-4 h-4" />
          HOME
        </Link>

        {/* POLICIES */}
        <Link
          to="/policy"
          className={`flex items-center gap-1.5 transition ${
            isActive('/policy')
              ? 'text-amber-400 border-b-2 border-amber-400 pb-1'
              : 'text-slate-300 hover:text-amber-400'
          }`}
        >
          <Shield className="w-4 h-4" />
          POLICIES
        </Link>

        {/* MY DASHBOARD (Visible when logged in) */}
        {user && (
          <Link
            to="/customer-dashboard"
            className={`flex items-center gap-1.5 transition ${
              isActive('/customer-dashboard')
                ? 'text-amber-400 border-b-2 border-amber-400 pb-1'
                : 'text-slate-300 hover:text-amber-400'
            }`}
          >
            <LayoutDashboard className="w-4 h-4 text-amber-400" />
            MY DASHBOARD
          </Link>
        )}

        {/* OUR STORY */}
        <Link
          to="/our-story"
          className={`flex items-center gap-1.5 transition ${
            isActive('/our-story')
              ? 'text-amber-400 border-b-2 border-amber-400 pb-1'
              : 'text-slate-300 hover:text-amber-400'
          }`}
        >
          <Info className="w-4 h-4" />
          OUR STORY
        </Link>

        {/* CONTACT US */}
        <Link
          to="/contact"
          className={`flex items-center gap-1.5 transition ${
            isActive('/contact')
              ? 'text-amber-400 border-b-2 border-amber-400 pb-1'
              : 'text-slate-300 hover:text-amber-400'
          }`}
        >
          <Phone className="w-4 h-4" />
          CONTACT US
        </Link>
      </div>

      {/* 3. AUTH / USER CONTROLS + MOBILE MENU TOGGLE */}
      <div className="flex items-center gap-2 sm:gap-3">
        {user ? (
          <div className="flex items-center gap-2 sm:gap-3">
            {/* User Profile Badge */}
            <Link
              to="/customer-dashboard"
              className="flex items-center gap-1.5 sm:gap-2 bg-slate-900 hover:bg-slate-800 border border-slate-700/80 text-amber-400 font-bold px-2.5 sm:px-3.5 py-2 rounded-xl text-xs transition max-w-[140px] sm:max-w-none"
            >
              <User className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span className="truncate">Hi, {user.name || user.email?.split('@')[0] || 'Customer'}</span>
            </Link>

            {/* Logout Button */}
            <button
              onClick={handleLogout}
              className="hidden sm:flex items-center gap-1.5 text-xs bg-rose-600/20 text-rose-400 border border-rose-600/30 font-bold px-3 py-2 rounded-xl hover:bg-rose-600 hover:text-white transition uppercase tracking-wider cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              LOGOUT
            </button>
          </div>
        ) : (
          <div className="hidden sm:flex items-center gap-2.5">
            <Link
              to="/customer-login"
              className={`flex items-center gap-1.5 font-black px-4 md:px-5 py-2.5 rounded-xl text-xs transition tracking-wide uppercase shadow-lg ${
                isActive('/customer-login')
                  ? 'bg-amber-400 text-slate-950 shadow-amber-400/20'
                  : 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-amber-500/10'
              }`}
            >
              <LogIn className="w-3.5 h-3.5" />
              LOGIN
            </Link>
            <Link
              to="/customer-register"
              className={`flex items-center gap-1.5 font-black px-4 md:px-5 py-2.5 rounded-xl text-xs transition tracking-wide uppercase ${
                isActive('/customer-register')
                  ? 'bg-slate-700 text-amber-400 border border-amber-400'
                  : 'bg-slate-800 hover:bg-slate-700 text-amber-400 border border-amber-500/30'
              }`}
            >
              <UserPlus className="w-3.5 h-3.5" />
              REGISTER
            </Link>
          </div>
        )}

        {/* Mobile Hamburger Button */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
          className="md:hidden p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-200 hover:text-amber-400 transition cursor-pointer"
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>
      </div>

      {/* 4. MOBILE DROPDOWN MENU */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-800/80 bg-[#070b19] px-4 py-4 space-y-2 text-xs font-bold tracking-wide uppercase">
          <Link
            to="/"
            className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl transition ${
              isActive('/') ? 'bg-amber-500/15 text-amber-400' : 'text-slate-300 hover:bg-slate-900'
            }`}
          >
            <Home className="w-4 h-4" />
            HOME
          </Link>
          <Link
            to="/policy"
            className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl transition ${
              isActive('/policy') ? 'bg-amber-500/15 text-amber-400' : 'text-slate-300 hover:bg-slate-900'
            }`}
          >
            <Shield className="w-4 h-4" />
            POLICIES
          </Link>
          {user && (
            <Link
              to="/customer-dashboard"
              className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl transition ${
                isActive('/customer-dashboard') ? 'bg-amber-500/15 text-amber-400' : 'text-slate-300 hover:bg-slate-900'
              }`}
            >
              <LayoutDashboard className="w-4 h-4 text-amber-400" />
              MY DASHBOARD
            </Link>
          )}
          <Link
            to="/our-story"
            className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl transition ${
              isActive('/our-story') ? 'bg-amber-500/15 text-amber-400' : 'text-slate-300 hover:bg-slate-900'
            }`}
          >
            <Info className="w-4 h-4" />
            OUR STORY
          </Link>
          <Link
            to="/contact"
            className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl transition ${
              isActive('/contact') ? 'bg-amber-500/15 text-amber-400' : 'text-slate-300 hover:bg-slate-900'
            }`}
          >
            <Phone className="w-4 h-4" />
            CONTACT US
          </Link>

          <div className="pt-2 border-t border-slate-800/80 flex flex-col gap-2 sm:hidden">
            {user ? (
              <button
                onClick={handleLogout}
                className="w-full flex items-center justify-center gap-1.5 text-xs bg-rose-600/20 text-rose-400 border border-rose-600/30 font-bold px-3 py-2.5 rounded-xl hover:bg-rose-600 hover:text-white transition uppercase tracking-wider cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                LOGOUT
              </button>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link
                  to="/customer-login"
                  className="flex items-center justify-center gap-1.5 font-black px-4 py-2.5 rounded-xl text-xs bg-amber-500 hover:bg-amber-400 text-slate-950 uppercase"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  LOGIN
                </Link>
                <Link
                  to="/customer-register"
                  className="flex items-center justify-center gap-1.5 font-black px-4 py-2.5 rounded-xl text-xs bg-slate-800 hover:bg-slate-700 text-amber-400 border border-amber-500/30 uppercase"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  REGISTER
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}