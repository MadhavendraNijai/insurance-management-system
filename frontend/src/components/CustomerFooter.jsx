import { Link } from 'react-router-dom';
import { Shield, Phone, Mail, MapPin, Share2, Globe, MessageSquare, ArrowUp } from 'lucide-react';

export default function CustomerFooter() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-[#040711] text-slate-400 border-t border-slate-800/80 font-sans mt-auto">
      {/* Top Banner Section */}
      <div className="border-b border-slate-800/60 bg-[#070b19] py-8">
        <div className="max-w-7xl mx-auto px-6 md:px-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-2xl text-amber-400">
              <Shield className="w-8 h-8" />
            </div>
            <div>
              <h3 className="text-white font-black uppercase text-lg tracking-wide">Need Help Choosing a Policy?</h3>
              <p className="text-xs text-slate-400">Our customer support specialists are available 24/7 to assist you.</p>
            </div>
          </div>
          <Link
            to="/customer-register"
            className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs px-6 py-3 rounded-xl uppercase tracking-wider transition shadow-lg shadow-amber-500/10 whitespace-nowrap"
          >
            Get Instant Quote
          </Link>
        </div>
      </div>

      {/* Main Footer Links */}
      <div className="max-w-7xl mx-auto px-6 md:px-8 py-12 md:py-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
        {/* Brand Column */}
        <div className="lg:col-span-2 space-y-4">
          <Link to="/" className="flex items-center gap-3">
            <div className="w-10 h-10 bg-amber-500 rounded-full flex items-center justify-center text-slate-950 font-black text-xl shadow-lg shadow-amber-500/20">
              P
            </div>
            <span className="text-2xl font-black tracking-wider text-white">POLICYNEST</span>
          </Link>
          <p className="text-xs text-slate-400 leading-relaxed max-w-sm">
            PolicyNest offers tailored digital insurance policies in India with instant approval, automated verification, and seamless online claim management.
          </p>
          <div className="text-[11px] text-slate-500 pt-1 space-y-0.5">
            <p><strong className="text-slate-400">IRDAI Web Aggregator License:</strong> IRDAI/WBA/2026/0892</p>
            <p><strong className="text-slate-400">CIN:</strong> U66000MH2026PTC384920</p>
          </div>
          {/* Community & Connect Links */}
          <div className="flex items-center gap-3 pt-2">
            <a href="#" title="India Portal" className="w-9 h-9 bg-slate-900 hover:bg-amber-500 hover:text-slate-950 text-slate-400 rounded-xl border border-slate-800 flex items-center justify-center transition">
              <Globe className="w-4 h-4" />
            </a>
            <a href="#" title="Social Share" className="w-9 h-9 bg-slate-900 hover:bg-amber-500 hover:text-slate-950 text-slate-400 rounded-xl border border-slate-800 flex items-center justify-center transition">
              <Share2 className="w-4 h-4" />
            </a>
            <a href="#" title="Live Chat" className="w-9 h-9 bg-slate-900 hover:bg-amber-500 hover:text-slate-950 text-slate-400 rounded-xl border border-slate-800 flex items-center justify-center transition">
              <MessageSquare className="w-4 h-4" />
            </a>
          </div>
        </div>

        {/* Quick Links */}
        <div className="space-y-3">
          <h4 className="text-white font-bold text-xs uppercase tracking-widest border-b border-amber-500/30 pb-2 inline-block">
            Quick Navigation
          </h4>
          <ul className="space-y-2 text-xs">
            <li><Link to="/" className="hover:text-amber-400 transition">Home</Link></li>
            <li><Link to="/customer-dashboard" className="hover:text-amber-400 transition">My Dashboard</Link></li>
            <li><Link to="/customer-login" className="hover:text-amber-400 transition">Customer Login</Link></li>
            <li><Link to="/customer-register" className="hover:text-amber-400 transition">Register Account</Link></li>
          </ul>
        </div>

        {/* Insurance Products */}
        <div className="space-y-3">
          <h4 className="text-white font-bold text-xs uppercase tracking-widest border-b border-amber-500/30 pb-2 inline-block">
            Insurance Products
          </h4>
          <ul className="space-y-2 text-xs">
            <li className="hover:text-amber-400 transition cursor-pointer">Health Shield</li>
            <li className="hover:text-amber-400 transition cursor-pointer">Auto Secure Gold</li>
            <li className="hover:text-amber-400 transition cursor-pointer">Family Protection</li>
            <li className="hover:text-amber-400 transition cursor-pointer">Term Life Guarantee</li>
          </ul>
        </div>

        {/* Contact Info */}
        <div className="space-y-3">
          <h4 className="text-white font-bold text-xs uppercase tracking-widest border-b border-amber-500/30 pb-2 inline-block">
            India Desk
          </h4>
          <ul className="space-y-3 text-xs">
            <li className="flex items-center gap-2.5 text-slate-300">
              <Phone className="w-4 h-4 text-amber-400 shrink-0" />
              <span>1800-180-POLICYS (76542)</span>
            </li>
            <li className="flex items-center gap-2.5 text-slate-300">
              <Mail className="w-4 h-4 text-amber-400 shrink-0" />
              <span>support@policynest.in</span>
            </li>
            <li className="flex items-start gap-2.5 text-slate-300">
              <MapPin className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <span>7th Floor, BKC G-Block, Bandra East, Mumbai, MH - 400051</span>
            </li>
          </ul>
        </div>
      </div>

      {/* Statutory Disclaimer Bar */}
      <div className="border-t border-slate-900 bg-[#03050c] py-4 px-6 md:px-8 text-[11px] text-slate-500">
        <div className="max-w-7xl mx-auto leading-relaxed">
          *Insurance is the subject matter of solicitation. Tax benefits are subject to provisions of the Income Tax Act, 1961 (Section 80D / Section 80C) and relevant amendments.
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-slate-900/80 bg-[#02040a] py-6 px-6 md:px-8">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>&copy; {new Date().getFullYear()} PolicyNest Financial Technologies Pvt. Ltd. All rights reserved.</p>

          <div className="flex items-center gap-6">
            <a href="#" className="hover:text-slate-300 transition">Privacy Policy</a>
            <a href="#" className="hover:text-slate-300 transition">Terms of Service</a>
            <a href="#" className="hover:text-slate-300 transition">Grievance Redressal</a>

            <button
              onClick={scrollToTop}
              className="p-2 bg-slate-900 border border-slate-800 text-amber-400 hover:bg-amber-500 hover:text-slate-950 rounded-lg transition ml-2 cursor-pointer"
              title="Scroll to top"
            >
              <ArrowUp className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}