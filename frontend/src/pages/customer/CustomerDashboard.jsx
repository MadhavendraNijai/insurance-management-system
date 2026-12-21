import { useState, useEffect } from 'react';
import { 
  ShieldCheck, Clock, CheckCircle2, FileText, 
  AlertCircle, ChevronRight, RefreshCw, Layers 
} from 'lucide-react';
import CustomerNavbar from '../../components/CustomerNavbar';

export default function CustomerDashboard() {
  const [applications, setApplications] = useState([]);
  const [selectedClaim, setSelectedClaim] = useState(null);

  useEffect(() => {
    const fetchApplications = async () => {
      const currentUser = JSON.parse(localStorage.getItem('user') || localStorage.getItem('loggedInUser') || '{}');
      const userEmail = currentUser?.email || '';

      try {
        const url = userEmail
          ? `http://localhost:5000/api/claims?email=${encodeURIComponent(userEmail)}`
          : 'http://localhost:5000/api/claims';
        const response = await fetch(url);
        const data = await response.json();
        if (response.ok && Array.isArray(data)) {
          setApplications(data);
        }
      } catch (err) {
        console.error('Failed to load customer applications:', err);
      }
    };

    fetchApplications();
  }, []);

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Approved':
        return 'bg-emerald-950/80 text-emerald-400 border-emerald-800/50';
      case 'Claimed':
        return 'bg-blue-950/80 text-blue-400 border-blue-800/50';
      case 'Pending Approval':
      case 'Under Review':
        return 'bg-amber-950/80 text-amber-400 border-amber-800/50';
      case 'Rejected':
        return 'bg-rose-950/80 text-rose-400 border-rose-800/50';
      default:
        return 'bg-slate-800 text-slate-300 border-slate-700';
    }
  };

  return (
    <div className="min-h-screen bg-[#070b19] text-white font-sans flex flex-col justify-between">
      <CustomerNavbar />

      <main className="max-w-7xl mx-auto px-6 py-10 w-full space-y-8 flex-1">
        {/* DASHBOARD HEADER */}
        <div>
          <span className="bg-amber-500/10 text-amber-400 border border-amber-500/20 text-[11px] font-black uppercase px-3 py-1 rounded-full tracking-wider inline-flex items-center gap-1.5 mb-2">
            <ShieldCheck className="w-3.5 h-3.5" /> Customer Portal
          </span>
          <h1 className="text-3xl font-black uppercase tracking-tight text-white">
            MY <span className="text-amber-400">APPLICATIONS & CLAIMS</span>
          </h1>
          <p className="text-slate-400 text-xs mt-1">
            Track your submitted scheme applications and monitor claim statuses in real time.
          </p>
        </div>

        {/* CONTENT AREA */}
        {applications.length === 0 ? (
          <div className="bg-[#0b1120] border border-slate-800 rounded-2xl p-12 text-center space-y-4">
            <FileText className="w-12 h-12 text-slate-600 mx-auto" />
            <h3 className="text-lg font-bold text-slate-300">No Applications Submitted Yet</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              You haven't applied for any insurance schemes yet. Visit the policies section to submit your first application.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* LEFT SIDE: SUBMITTED SCHEMES LIST */}
            <div className="lg:col-span-2 space-y-4">
              <h2 className="text-sm font-black uppercase tracking-wider text-slate-400 flex items-center gap-2">
                <Layers className="w-4 h-4 text-amber-400" /> Submitted Schemes ({applications.length})
              </h2>

              {applications.map((app) => (
                <div 
                  key={app.applicationId}
                  className="bg-[#0b1120] border border-slate-800/80 hover:border-slate-700 rounded-2xl p-6 transition space-y-4"
                >
                  <div className="flex flex-wrap justify-between items-start gap-2">
                    <div>
                      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                        {app.category} • ID: {app.applicationId}
                      </span>
                      <h3 className="text-lg font-bold text-white mt-0.5">{app.policyTitle}</h3>
                    </div>
                    <span className={`text-[10px] font-black uppercase px-2.5 py-1 rounded-md border ${getStatusBadge(app.status)}`}>
                      {app.status}
                    </span>
                  </div>

                  {/* Summary Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-[#060a17] p-3 rounded-xl border border-slate-800/60 text-xs">
                    <div>
                      <p className="text-[10px] font-bold uppercase text-slate-500">Premium</p>
                      <p className="font-bold text-amber-400 mt-0.5">{app.premium}</p>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold uppercase text-slate-500">Coverage</p>
                      <p className="font-bold text-white mt-0.5">{app.coverage}</p>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold uppercase text-slate-500">Nominee</p>
                      <p className="font-medium text-slate-300 mt-0.5 truncate">{app.nomineeName}</p>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold uppercase text-slate-500">Applied Date</p>
                      <p className="font-medium text-slate-300 mt-0.5">{app.appliedDate}</p>
                    </div>
                  </div>

                  <div className="flex justify-between items-center pt-1">
                    <span className="text-[11px] text-slate-400 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-amber-400" />
                      Status: <strong className="text-white">{app.claimStatus}</strong>
                    </span>

                    <button
                      onClick={() => setSelectedClaim(app)}
                      className="bg-[#111c35] hover:bg-amber-500 hover:text-slate-950 text-white font-bold px-4 py-2 rounded-xl text-xs uppercase tracking-wider transition border border-slate-800 flex items-center gap-1 cursor-pointer"
                    >
                      Track Claim <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* RIGHT SIDE: TRACK CLAIM STATUS TRACKER */}
            <div className="space-y-4">
              <h2 className="text-sm font-black uppercase tracking-wider text-slate-400 flex items-center gap-2">
                <RefreshCw className="w-4 h-4 text-amber-400" /> Track Claim Tracker
              </h2>

              {selectedClaim ? (
                <div className="bg-[#0b1120] border border-amber-500/30 rounded-2xl p-6 space-y-6">
                  <div>
                    <span className="text-[10px] font-black uppercase text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                      Tracking ID: {selectedClaim.applicationId}
                    </span>
                    <h3 className="text-base font-bold text-white mt-2">{selectedClaim.policyTitle}</h3>
                  </div>

                  {/* TRACKING TIMELINE */}
                  <div className="space-y-5 text-xs relative before:absolute before:left-3 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-800">
                    
                    {/* Step 1 */}
                    <div className="relative pl-8 flex items-start gap-2">
                      <div className="absolute left-1 top-0.5 w-4 h-4 rounded-full bg-emerald-500 border-2 border-[#0b1120] flex items-center justify-center">
                        <CheckCircle2 className="w-3 h-3 text-slate-950" />
                      </div>
                      <div>
                        <p className="font-bold text-white">Application Received</p>
                        <p className="text-[10px] text-slate-500">{selectedClaim.appliedDate}</p>
                      </div>
                    </div>

                    {/* Step 2 */}
                    <div className="relative pl-8 flex items-start gap-2">
                      <div className="absolute left-1 top-0.5 w-4 h-4 rounded-full bg-amber-500 border-2 border-[#0b1120] flex items-center justify-center">
                        <Clock className="w-3 h-3 text-slate-950" />
                      </div>
                      <div>
                        <p className="font-bold text-amber-400">Under Verification</p>
                        <p className="text-[10px] text-slate-500">Document checking in progress</p>
                      </div>
                    </div>

                    {/* Step 3 */}
                    <div className={`relative pl-8 flex items-start gap-2 ${['Claimed', 'Under Review', 'Approved', 'Rejected'].includes(selectedClaim.claimStatus) ? '' : 'opacity-50'}`}>
                      <div className={`absolute left-1 top-0.5 w-4 h-4 rounded-full border-2 border-[#0b1120] flex items-center justify-center ${
                        ['Claimed', 'Under Review', 'Approved', 'Rejected'].includes(selectedClaim.claimStatus) ? 'bg-blue-500' : 'bg-slate-700'
                      }`}>
                        {['Claimed', 'Under Review', 'Approved', 'Rejected'].includes(selectedClaim.claimStatus) && (
                          <CheckCircle2 className="w-3 h-3 text-slate-950" />
                        )}
                      </div>
                      <div>
                        <p className={`font-bold ${['Claimed', 'Under Review', 'Approved', 'Rejected'].includes(selectedClaim.claimStatus) ? 'text-blue-400' : 'text-slate-400'}`}>
                          Claim Initiated
                        </p>
                        <p className="text-[10px] text-slate-500">
                          {selectedClaim.claimedByRole
                            ? `By ${selectedClaim.claimedByName || selectedClaim.claimedByRole} (${selectedClaim.claimedByRole.toUpperCase()})`
                            : 'Pending agent/admin claim'}
                        </p>
                      </div>
                    </div>

                    {/* Step 4 */}
                    <div className={`relative pl-8 flex items-start gap-2 ${['Approved', 'Rejected'].includes(selectedClaim.claimStatus) ? '' : 'opacity-50'}`}>
                      <div className={`absolute left-1 top-0.5 w-4 h-4 rounded-full border-2 border-[#0b1120] flex items-center justify-center ${
                        selectedClaim.claimStatus === 'Approved' ? 'bg-emerald-500' :
                        selectedClaim.claimStatus === 'Rejected' ? 'bg-rose-500' : 'bg-slate-700'
                      }`} />
                      <div>
                        <p className={`font-bold ${
                          selectedClaim.claimStatus === 'Approved' ? 'text-emerald-400' :
                          selectedClaim.claimStatus === 'Rejected' ? 'text-rose-400' : 'text-slate-400'
                        }`}>
                          {selectedClaim.claimStatus === 'Approved' ? 'Claim Approved' :
                           selectedClaim.claimStatus === 'Rejected' ? 'Claim Rejected' : 'Claim Settlement Ready'}
                        </p>
                        <p className="text-[10px] text-slate-500">
                          {selectedClaim.claimAmount ? `Amount: ${selectedClaim.claimAmount}` : 'In case of claims'}
                        </p>
                        {selectedClaim.claimReason && (
                          <p className="text-[10px] text-slate-400 mt-0.5">Reason: {selectedClaim.claimReason}</p>
                        )}
                      </div>
                    </div>

                  </div>

                  <button
                    onClick={() => setSelectedClaim(null)}
                    className="w-full bg-[#111c35] hover:bg-slate-800 text-slate-300 font-bold py-2 rounded-xl text-xs uppercase tracking-wider border border-slate-800 transition cursor-pointer"
                  >
                    Close Tracker
                  </button>
                </div>
              ) : (
                <div className="bg-[#0b1120] border border-slate-800 rounded-2xl p-6 text-center space-y-3">
                  <AlertCircle className="w-8 h-8 text-amber-400/80 mx-auto" />
                  <p className="text-xs text-slate-400">
                    Select <strong className="text-white">"Track Claim"</strong> on any submitted application to view real-time processing stages.
                  </p>
                </div>
              )}
            </div>

          </div>
        )}
      </main>
    </div>
  );
}