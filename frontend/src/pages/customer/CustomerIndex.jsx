import { useState } from 'react';
import { 
  Shield, Phone, MessageSquare, ArrowRight, CheckCircle2, 
  HeartPulse, Car, Home, Heart, ChevronRight, Sparkles 
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import CustomerNavbar from '../../components/CustomerNavbar';
import CustomerFooter from '../../components/CustomerFooter';


export default function CustomerIndex() {
  const navigate = useNavigate();
  const [selectedCategory, setSelectedCategory] = useState('All');

  // Policy Categories Data
  const categories = [
    {
      id: 'HEALTH',
      name: 'Health Insurance',
      icon: HeartPulse,
      desc: 'Comprehensive medical coverage, cashless hospitalization, and preventive checkups.',
      count: '12 Schemes Available',
      badge: 'Most Popular',
      color: 'from-rose-500/20 to-rose-950/40 border-rose-500/30 text-rose-400'
    },
    {
      id: 'AUTO',
      name: 'Auto Insurance',
      icon: Car,
      desc: 'Zero depreciation, 24x7 roadside assistance, and instant claim processing.',
      count: '8 Schemes Available',
      badge: 'Fast Track',
      color: 'from-amber-500/20 to-amber-950/40 border-amber-500/30 text-amber-400'
    },
    {
      id: 'LIFE',
      name: 'Life & Term Cover',
      icon: Heart,
      desc: 'Long-term financial protection for your family with added Sec 80C tax benefits.',
      count: '10 Schemes Available',
      badge: 'High Value',
      color: 'from-emerald-500/20 to-emerald-950/40 border-emerald-500/30 text-emerald-400'
    },
    {
      id: 'PROPERTY',
      name: 'Property Protect',
      icon: Home,
      desc: 'Shield your home, structural assets, and contents against fire and theft.',
      count: '6 Schemes Available',
      badge: 'Essential',
      color: 'from-blue-500/20 to-blue-950/40 border-blue-500/30 text-blue-400'
    }
  ];

  // Handler to navigate to PolicyPage with category query param
  const handleCategoryClick = (catId) => {
    if (catId === 'All') {
      navigate('/policy');
    } else {
      navigate(`/policy?category=${catId.toLowerCase()}`);
    }
  };

  const filteredCategories = selectedCategory === 'All' 
    ? categories 
    : categories.filter(c => c.id === selectedCategory);

  return (
    <div className="min-h-screen bg-[#070b19] text-white font-sans flex flex-col justify-between">
      {/* 1. TOP NAVBAR */}
      <CustomerNavbar />

      {/* 2. HERO BANNER SECTION */}
      <section id="home" className="relative flex-1 flex items-center justify-center px-4 sm:px-8 py-10 sm:py-16 bg-gradient-to-br from-[#070b19] via-[#0c142c] to-[#070b19] overflow-hidden border-b border-slate-800/50">
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl" />

        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center z-10 w-full">
          {/* Left Column: Offer Highlights */}
          <div className="lg:col-span-3 space-y-6">
            <span className="bg-rose-600 text-white font-black text-xs uppercase px-3 py-1 rounded tracking-wider inline-block">
              PROTECT NOW
            </span>
            <h2 className="text-3xl font-black uppercase text-amber-400 tracking-tight">
              HEALTH CATEGORY
            </h2>
            <ul className="space-y-2 text-xs font-semibold text-slate-300">
              <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> GOLD SHIELD EDITION</li>
              <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> PLATINUM FAMILY COVER</li>
              <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> SENIOR CITIZEN PLUS</li>
              <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> CRITICAL ILLNESS CARE</li>
            </ul>

            <div className="pt-4 border-t border-slate-800/80">
              <h3 className="text-lg font-bold text-amber-400 uppercase">AUTO CATEGORY</h3>
              <ul className="space-y-2 text-xs font-semibold text-slate-300 mt-2">
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> ZERO DEPRECIATION</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> 24x7 ROAD ASSISTANCE</li>
              </ul>
            </div>
          </div>

          {/* Center Column: Visual Graphic Banner */}
          <div className="lg:col-span-6 flex flex-col items-center text-center space-y-5 sm:space-y-6">
            <div className="relative">
              <Shield className="w-28 h-28 sm:w-40 sm:h-40 md:w-48 md:h-48 text-amber-400 drop-shadow-[0_0_35px_rgba(251,191,36,0.3)] stroke-[1.5]" />
            </div>
            <div>
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-white uppercase">
                SECURE YOUR FUTURE WITH <span className="text-amber-400">POLICYNEST</span>
              </h1>
              <p className="text-slate-400 text-sm max-w-lg mt-3 leading-relaxed">
                Tailored insurance policies with instant approvals, digital document verification, and 24/7 claim settlement assistance.
              </p>
            </div>
            <Link
              to="/policy"
              className="inline-flex items-center gap-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black px-8 py-3.5 rounded-full transition shadow-xl shadow-amber-500/20 text-sm tracking-wider uppercase cursor-pointer"
            >
              EXPLORE SCHEMES <ArrowRight className="w-5 h-5" />
            </Link>
          </div>

          {/* Right Column: Features List */}
          <div className="lg:col-span-3 space-y-6 text-left">
            <span className="bg-rose-600 text-white font-black text-xs uppercase px-3 py-1 rounded tracking-wider inline-block">
              NEW SERIES 2026
            </span>
            <ul className="space-y-3 text-xs font-semibold text-slate-300">
              <li className="flex items-center gap-2 justify-start">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" /> CASHLESS HOSPITALIZATION
              </li>
              <li className="flex items-center gap-2 justify-end lg:justify-start">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" /> INSTANT CLAIM APPROVAL
              </li>
              <li className="flex items-center gap-2 justify-end lg:justify-start">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" /> NO CLAIM BONUS BENEFIT
              </li>
              <li className="flex items-center gap-2 justify-end lg:justify-start">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" /> TAX BENEFIT UNDER SEC 80D
              </li>
              <li className="flex items-center gap-2 justify-end lg:justify-start">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" /> DEDICATED CLAIM AGENT
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* 3. POLICY CATEGORIES SECTION */}
      <section className="max-w-7xl mx-auto px-8 py-16 w-full space-y-10 flex-1">
        
        {/* Section Header & Filters */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-slate-800/60 pb-8">
          <div>
            <span className="text-amber-400 text-[11px] font-black uppercase tracking-wider flex items-center gap-1.5 mb-2">
              <Sparkles className="w-4 h-4" /> BROWSE BY COVERAGE
            </span>
            <h2 className="text-3xl font-black uppercase tracking-tight text-white">
              INSURANCE <span className="text-amber-400">CATEGORIES</span>
            </h2>
            <p className="text-slate-400 text-xs mt-1">
              Select a category to view specialized plans designed for your personal and family needs.
            </p>
          </div>

          {/* Category Filter Pills */}
          <div className="flex flex-wrap gap-2">
            {['All', 'HEALTH', 'AUTO', 'LIFE', 'PROPERTY'].map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-5 py-2 rounded-full text-xs font-black uppercase tracking-wider transition cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                    : 'bg-[#0b1120] text-slate-400 hover:text-white border border-slate-800'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Categories Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {filteredCategories.map((cat) => {
            const Icon = cat.icon;
            return (
              <div
                key={cat.id}
                onClick={() => handleCategoryClick(cat.id)}
                className={`bg-gradient-to-b ${cat.color} border rounded-2xl p-6 flex flex-col justify-between hover:scale-[1.02] transition duration-300 cursor-pointer group shadow-xl relative overflow-hidden`}
              >
                <div>
                  <div className="flex justify-between items-center mb-6">
                    <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800">
                      <Icon className="w-6 h-6" />
                    </div>
                    <span className="text-[10px] font-black uppercase bg-slate-950/80 px-2.5 py-1 rounded-md border border-slate-800 text-slate-300">
                      {cat.badge}
                    </span>
                  </div>

                  <h3 className="text-xl font-bold text-white group-hover:text-amber-400 transition">
                    {cat.name}
                  </h3>
                  <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                    {cat.desc}
                  </p>
                </div>

                <div className="pt-6 mt-6 border-t border-slate-800/60 flex justify-between items-center text-xs">
                  <span className="text-[11px] font-bold text-slate-400">{cat.count}</span>
                  <span className="text-amber-400 font-bold flex items-center gap-1 group-hover:translate-x-1 transition">
                    View Schemes <ChevronRight className="w-4 h-4" />
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>
      {/* 5. FLOATING ACTION BUTTONS */}
      <div className="fixed bottom-6 left-6 z-50">
        <button className="bg-slate-900 hover:bg-slate-800 text-white p-3.5 rounded-full shadow-2xl border border-slate-800 transition cursor-pointer">
          <Phone className="w-5 h-5 text-amber-400" />
        </button>
      </div>

      <div className="fixed bottom-6 right-6 z-50">
        <button className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 p-3.5 rounded-full shadow-2xl transition cursor-pointer">
          <MessageSquare className="w-5 h-5 fill-slate-950" />
        </button>
      </div>
      <CustomerFooter />
    </div>
  );
}