import CustomerNavbar from '../../components/CustomerNavbar';
import { ShieldCheck, Users, Target, Award, Heart, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function OurStory() {
  const stats = [
    { label: 'Active Policyholders', value: '250K+' },
    { label: 'Claim Settlement Ratio', value: '98.6%' },
    { label: 'Partner Hospitals & Garages', value: '12,000+' },
    { label: 'Support Assistance', value: '24/7' },
  ];

  const values = [
    {
      icon: ShieldCheck,
      title: 'Trust & Transparency',
      description: 'Zero hidden clauses. Every policy term and coverage detail is laid out with crystal clarity.'
    },
    {
      icon: Target,
      title: 'Instant Digital Claims',
      description: 'Streamlined digital claims processing backed by intelligent automated workflows for fast payouts.'
    },
    {
      icon: Users,
      title: 'Customer First Culture',
      description: 'Our dedicated claim managers guide you through every step when you need us most.'
    },
    {
      icon: Award,
      title: 'Industry Leadership',
      description: 'Consistently recognized for product innovation and customer excellence across India.'
    }
  ];

  return (
    <div id="our-story" className="min-h-screen bg-[#070b19] text-white font-sans flex flex-col justify-between">
      <CustomerNavbar />

      <main className="flex-1">
        {/* HERO BANNER */}
        <section className="bg-gradient-to-r from-[#070b19] via-[#0c142c] to-[#070b19] px-8 py-16 border-b border-slate-800/80 relative overflow-hidden">
          <div className="max-w-5xl mx-auto text-center space-y-4">
            <span className="bg-amber-500/10 text-amber-400 border border-amber-500/20 text-[11px] font-black uppercase px-3 py-1 rounded-full tracking-wider inline-block">
              ABOUT POLICYNEST
            </span>
            <h1 className="text-4xl md:text-5xl font-black uppercase tracking-tight text-white">
              REDEFINING <span className="text-amber-400">INSURANCE</span> FOR TOMORROW
            </h1>
            <p className="text-slate-400 text-xs md:text-sm max-w-2xl mx-auto leading-relaxed">
              Founded with a mission to simplify coverage, PolicyNest combines cutting-edge fintech technology with human empathy to safeguard what matters most to you.
            </p>
          </div>
        </section>

        {/* STATS COUNTER */}
        <section className="max-w-7xl mx-auto px-8 py-12">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 bg-[#0b1120] border border-slate-800 rounded-2xl p-6 shadow-2xl">
            {stats.map((stat, idx) => (
              <div key={idx} className="text-center space-y-1">
                <p className="text-2xl md:text-3xl font-black text-amber-400">{stat.value}</p>
                <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">{stat.label}</p>
              </div>
            ))}
          </div>
        </section>

        {/* MISSION & VISION */}
        <section className="max-w-7xl mx-auto px-8 py-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
            <div className="bg-[#0b1120] border border-slate-800 rounded-2xl p-8 space-y-4 shadow-xl">
              <span className="text-amber-400 font-bold text-xs uppercase tracking-widest">Our Mission</span>
              <h2 className="text-2xl font-black text-white uppercase">Empowering Millions With Easy Protection</h2>
              <p className="text-xs text-slate-400 leading-relaxed">
                Insurance shouldn’t be confusing or tedious. We designed PolicyNest to erase jargon, eliminate physical paperwork, and allow families and businesses to secure comprehensive health, auto, and life policies in minutes.
              </p>
            </div>

            <div className="bg-[#0b1120] border border-slate-800 rounded-2xl p-8 space-y-4 shadow-xl">
              <span className="text-amber-400 font-bold text-xs uppercase tracking-widest">Our Vision</span>
              <h2 className="text-2xl font-black text-white uppercase">Zero Friction, 100% Peace of Mind</h2>
              <p className="text-xs text-slate-400 leading-relaxed">
                We envision a future where claim settlements happen instantly with zero stress. By combining intelligent document verification with dedicated human assistance, we ensure you are never left waiting.
              </p>
            </div>
          </div>
        </section>

        {/* CORE VALUES */}
        <section className="max-w-7xl mx-auto px-8 py-12 space-y-8">
          <div className="text-center space-y-2">
            <h2 className="text-2xl md:text-3xl font-black uppercase text-white">
              WHAT WE <span className="text-amber-400">STAND FOR</span>
            </h2>
            <p className="text-xs text-slate-400 max-w-lg mx-auto">
              Our core principles guide every policy we create and every claim we settle.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {values.map((item, idx) => {
              const Icon = item.icon;
              return (
                <div key={idx} className="bg-[#0b1120] border border-slate-800 hover:border-amber-500/40 p-6 rounded-2xl space-y-3 transition group">
                  <div className="w-10 h-10 bg-amber-500/10 text-amber-400 rounded-xl flex items-center justify-center border border-amber-500/20 group-hover:scale-110 transition-transform">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-sm font-bold text-white group-hover:text-amber-400 transition">{item.title}</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">{item.description}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* CTA CALLOUT */}
        <section className="max-w-5xl mx-auto px-8 py-10">
          <div className="bg-gradient-to-r from-amber-500 to-amber-600 rounded-2xl p-8 text-slate-950 flex flex-col md:flex-row items-center justify-between gap-6 shadow-2xl">
            <div>
              <h3 className="text-2xl font-black uppercase tracking-tight">Ready to Protect Your Tomorrow?</h3>
              <p className="text-xs font-semibold text-slate-900 mt-1">Explore our range of customizable insurance schemes now.</p>
            </div>
            <Link
              to="/policy"
              className="bg-slate-950 text-white font-bold px-6 py-3 rounded-xl text-xs uppercase tracking-wider flex items-center gap-2 hover:bg-slate-900 transition flex-shrink-0"
            >
              View Schemes <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}