import { useState } from 'react';
import CustomerNavbar from '../../components/CustomerNavbar';
import { Mail, Phone, MapPin, Clock, Send, MessageSquareCheck } from 'lucide-react';

export default function ContactUs() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });

  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) {
      alert('Please fill out all required fields.');
      return;
    }
    setIsSubmitted(true);
    setFormData({ name: '', email: '', subject: '', message: '' });
  };

  return (
    <div id="contact" className="min-h-screen bg-[#070b19] text-white font-sans flex flex-col justify-between">
      <CustomerNavbar />

      <main className="flex-1 max-w-7xl mx-auto px-8 py-12 w-full space-y-12">
        {/* HEADER */}
        <div className="text-center space-y-3 max-w-2xl mx-auto">
          <span className="bg-amber-500/10 text-amber-400 border border-amber-500/20 text-[11px] font-black uppercase px-3 py-1 rounded-full tracking-wider inline-block">
            GET IN TOUCH
          </span>
          <h1 className="text-3xl md:text-4xl font-black uppercase text-white tracking-tight">
            WE'RE HERE TO <span className="text-amber-400">HELP YOU</span>
          </h1>
          <p className="text-xs md:text-sm text-slate-400 leading-relaxed">
            Have questions about our policy schemes or need assistance with an active claim? Send us a message and our support team will reply promptly.
          </p>
        </div>

        {/* MAIN CONTACT GRID */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT: CONTACT INFORMATION CARDS */}
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-[#0b1120] border border-slate-800 rounded-2xl p-6 space-y-6 shadow-xl">
              <h2 className="text-lg font-bold text-white uppercase tracking-wider">Support Directory</h2>

              <div className="space-y-5 text-xs">
                {/* Phone */}
                <div className="flex items-start gap-4">
                  <div className="p-3 bg-amber-500/10 text-amber-400 rounded-xl border border-amber-500/20">
                    <Phone className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-slate-500 uppercase">Toll-Free India Helpline</p>
                    <p className="font-bold text-white text-sm mt-0.5">1800-180-POLICYS (76542)</p>
                    <p className="text-slate-400 text-[11px]">+91 (022) 6123-4567</p>
                  </div>
                </div>

                {/* Email */}
                <div className="flex items-start gap-4">
                  <div className="p-3 bg-amber-500/10 text-amber-400 rounded-xl border border-amber-500/20">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-slate-500 uppercase">Email Support</p>
                    <p className="font-bold text-white text-sm mt-0.5">support@policynest.in</p>
                    <p className="text-slate-400 text-[11px]">claims@policynest.in</p>
                  </div>
                </div>

                {/* Address */}
                <div className="flex items-start gap-4">
                  <div className="p-3 bg-amber-500/10 text-amber-400 rounded-xl border border-amber-500/20">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-slate-500 uppercase">Registered Corporate Office</p>
                    <p className="font-bold text-white mt-0.5">PolicyNest Towers, BKC</p>
                    <p className="text-slate-400 text-[11px]">7th Floor, G-Block, Bandra Kurla Complex, Mumbai, Maharashtra 400051</p>
                  </div>
                </div>

                {/* Operating Hours */}
                <div className="flex items-start gap-4 pt-2 border-t border-slate-800">
                  <div className="p-3 bg-amber-500/10 text-amber-400 rounded-xl border border-amber-500/20">
                    <Clock className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-slate-500 uppercase">Support Hours (IST)</p>
                    <p className="font-bold text-white mt-0.5">24/7 Cashless Claims Emergency</p>
                    <p className="text-slate-400 text-[11px]">Mon - Sat: 9:00 AM – 8:00 PM IST</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT: CONTACT FORM */}
          <div className="lg:col-span-7 bg-[#0b1120] border border-slate-800 rounded-2xl p-6 md:p-8 shadow-xl relative">
            {isSubmitted ? (
              <div className="text-center py-12 space-y-4">
                <div className="w-14 h-14 bg-emerald-500/10 text-emerald-400 rounded-full flex items-center justify-center mx-auto border border-emerald-500/20">
                  <MessageSquareCheck className="w-8 h-8" />
                </div>
                <h3 className="text-2xl font-black text-white uppercase">Message Sent Successfully!</h3>
                <p className="text-xs text-slate-400 max-w-md mx-auto">
                  Thank you for contacting PolicyNest. Our India customer desk has received your request and will get back to you within 24 business hours.
                </p>
                <button
                  onClick={() => setIsSubmitted(false)}
                  className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-black px-6 py-2.5 rounded-xl text-xs uppercase tracking-wider transition mt-4 cursor-pointer"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <h2 className="text-lg font-bold text-white uppercase tracking-wider mb-2">Send Us A Message</h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Name */}
                  <div>
                    <label className="block text-slate-400 uppercase font-bold text-[10px] mb-1">
                      Your Name *
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Rahul Sharma"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full bg-[#0d1427] border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400"
                      required
                    />
                  </div>

                  {/* Email */}
                  <div>
                    <label className="block text-slate-400 uppercase font-bold text-[10px] mb-1">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      placeholder="rahul@example.in"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full bg-[#0d1427] border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400"
                      required
                    />
                  </div>
                </div>

                {/* Subject */}
                <div>
                  <label className="block text-slate-400 uppercase font-bold text-[10px] mb-1">
                    Subject / Policy Query
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Health Insurance Plan, GST Benefit or Claim Support"
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                    className="w-full bg-[#0d1427] border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400"
                  />
                </div>

                {/* Message */}
                <div>
                  <label className="block text-slate-400 uppercase font-bold text-[10px] mb-1">
                    Your Message *
                  </label>
                  <textarea
                    rows="4"
                    placeholder="Describe how we can assist you..."
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    className="w-full bg-[#0d1427] border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400"
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-amber-500 hover:bg-amber-400 text-slate-950 font-black py-3 rounded-xl transition text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Send className="w-4 h-4" /> Send Message
                </button>
              </form>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}