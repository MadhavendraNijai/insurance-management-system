import React, { useState } from 'react';
import { FileCheck, X, CheckCircle2, Clock, XCircle, ShieldAlert } from 'lucide-react';

const STATUS_BADGES = {
  'Claimed': 'bg-blue-500/10 text-blue-400 border-blue-500/20',
  'Under Review': 'bg-amber-500/10 text-amber-400 border-amber-500/20',
  'Approved': 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
  'Rejected': 'bg-rose-500/10 text-rose-400 border-rose-500/20',
  'Active - Eligible for Claim': 'bg-slate-800 text-slate-300 border-slate-700'
};

export default function ClaimsManagementPanel({
  claims,
  loading,
  searchTerm,
  actorRole,
  actorName,
  onClaimUpdated,
  onNotify
}) {
  const [selectedClaim, setSelectedClaim] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [claimForm, setClaimForm] = useState({
    claimStatus: 'Claimed',
    claimAmount: '',
    claimReason: ''
  });

  const filteredClaims = claims.filter((item) => {
    const q = (searchTerm || '').toLowerCase();
    if (!q) return true;
    return (
      item.applicationId?.toLowerCase().includes(q) ||
      item.customerName?.toLowerCase().includes(q) ||
      item.customerEmail?.toLowerCase().includes(q) ||
      item.policyTitle?.toLowerCase().includes(q) ||
      item.claimStatus?.toLowerCase().includes(q)
    );
  });

  const openClaimModal = (item) => {
    setSelectedClaim(item);
    setClaimForm({
      claimStatus:
        ['Claimed', 'Under Review', 'Approved', 'Rejected'].includes(item.claimStatus)
          ? item.claimStatus
          : 'Claimed',
      claimAmount: item.claimAmount || item.coverage || '',
      claimReason: item.claimReason || ''
    });
  };

  const handleClaimSubmit = async (e) => {
    e.preventDefault();
    if (!selectedClaim) return;

    setSubmitting(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(
        `http://localhost:5000/api/claims/${encodeURIComponent(selectedClaim.applicationId)}/claim`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {})
          },
          body: JSON.stringify({
            claimStatus: claimForm.claimStatus,
            claimAmount: claimForm.claimAmount,
            claimReason: claimForm.claimReason,
            claimedByRole: actorRole,
            claimedByName: actorName
          })
        }
      );

      const data = await response.json();
      if (!response.ok) {
        alert(data.message || 'Failed to update policy claim.');
        return;
      }

      onClaimUpdated(data.application);
      onNotify(data.message);
      setSelectedClaim(null);
    } catch (err) {
      console.error('Claim update error:', err);
      alert('Server error while claiming customer policy.');
    } finally {
      setSubmitting(false);
    }
  };

  const renderStatusIcon = (status) => {
    if (status === 'Approved') return <CheckCircle2 size={12} />;
    if (status === 'Rejected') return <XCircle size={12} />;
    if (status === 'Under Review') return <Clock size={12} />;
    if (status === 'Claimed') return <FileCheck size={12} />;
    return <ShieldAlert size={12} />;
  };

  return (
    <>
      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-xl">
        <div className="p-4 border-b border-slate-800 flex justify-between items-center bg-slate-900/80">
          <h3 className="font-semibold text-white">
            Customer Policy Claims ({filteredClaims.length})
          </h3>
          <span className="text-xs text-slate-400">
            Acting as <strong className="text-blue-400 uppercase">{actorRole}</strong>
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-300">
            <thead className="bg-slate-950/60 text-slate-400 uppercase text-xs border-b border-slate-800">
              <tr>
                <th className="py-3.5 px-4 font-semibold">App ID</th>
                <th className="py-3.5 px-4 font-semibold">Customer</th>
                <th className="py-3.5 px-4 font-semibold">Policy</th>
                <th className="py-3.5 px-4 font-semibold">Coverage</th>
                <th className="py-3.5 px-4 font-semibold">Claim Status</th>
                <th className="py-3.5 px-4 font-semibold">Claimed By</th>
                <th className="py-3.5 px-4 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {loading ? (
                <tr>
                  <td colSpan="7" className="text-center py-8 text-slate-500">
                    Loading customer policies...
                  </td>
                </tr>
              ) : filteredClaims.length > 0 ? (
                filteredClaims.map((item) => {
                  const isAlreadyClaimed = ['Claimed', 'Under Review', 'Approved', 'Rejected'].includes(item.claimStatus);
                  const badgeClass = STATUS_BADGES[item.claimStatus] || STATUS_BADGES['Active - Eligible for Claim'];
                  return (
                    <tr key={item.applicationId} className="hover:bg-slate-800/40 transition">
                      <td className="py-4 px-4 font-mono text-xs text-blue-400 font-semibold">
                        {item.applicationId}
                      </td>
                      <td className="py-4 px-4">
                        <p className="font-semibold text-white">{item.customerName}</p>
                        <p className="text-xs text-slate-400">{item.customerEmail}</p>
                      </td>
                      <td className="py-4 px-4">
                        <p className="font-medium text-white">{item.policyTitle}</p>
                        <p className="text-[11px] text-slate-400">{item.category} • {item.premium}</p>
                      </td>
                      <td className="py-4 px-4">
                        <p className="font-semibold text-white">{item.coverage}</p>
                        {item.claimAmount && (
                          <p className="text-[11px] text-blue-400">Claim: {item.claimAmount}</p>
                        )}
                      </td>
                      <td className="py-4 px-4">
                        <span className={`inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full font-medium border ${badgeClass}`}>
                          {renderStatusIcon(item.claimStatus)}
                          {item.claimStatus}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-xs text-slate-400">
                        {item.claimedByRole ? (
                          <div>
                            <p className="text-slate-200 font-medium">{item.claimedByName || item.claimedByRole}</p>
                            <p className="text-[10px] uppercase text-blue-400">{item.claimedByRole}</p>
                          </div>
                        ) : (
                          '—'
                        )}
                      </td>
                      <td className="py-4 px-4 text-right">
                        <button
                          onClick={() => openClaimModal(item)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                            isAlreadyClaimed
                              ? 'bg-slate-800 hover:bg-blue-600 text-slate-200 hover:text-white border border-slate-700'
                              : 'bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-600/20'
                          }`}
                        >
                          {isAlreadyClaimed ? 'Update Claim' : 'Claim Policy'}
                        </button>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="7" className="text-center py-8 text-slate-500">
                    No customer policy applications found yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selectedClaim && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 border border-slate-800 w-full max-w-md rounded-2xl shadow-2xl overflow-hidden">
            <div className="flex justify-between items-center px-6 py-4 border-b border-slate-800 bg-slate-900/80">
              <div>
                <h3 className="font-bold text-white text-lg">Claim Customer Policy</h3>
                <p className="text-xs text-slate-400">
                  {selectedClaim.applicationId} • {selectedClaim.customerName}
                </p>
              </div>
              <button onClick={() => setSelectedClaim(null)} className="text-slate-400 hover:text-white cursor-pointer">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleClaimSubmit} className="p-6 space-y-4">
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs space-y-1">
                <p className="text-slate-400">Policy: <span className="text-white font-semibold">{selectedClaim.policyTitle}</span></p>
                <p className="text-slate-400">Sum Insured: <span className="text-emerald-400 font-semibold">{selectedClaim.coverage}</span></p>
                <p className="text-slate-400">Nominee: <span className="text-slate-200">{selectedClaim.nomineeName} ({selectedClaim.nomineeRelation})</span></p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Claim Status</label>
                <select
                  value={claimForm.claimStatus}
                  onChange={(e) => setClaimForm({ ...claimForm, claimStatus: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                >
                  <option value="Claimed">Claimed</option>
                  <option value="Under Review">Under Review</option>
                  <option value="Approved">Approved</option>
                  <option value="Rejected">Rejected</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Claim Amount</label>
                <input
                  type="text"
                  required
                  value={claimForm.claimAmount}
                  onChange={(e) => setClaimForm({ ...claimForm, claimAmount: e.target.value })}
                  placeholder="e.g. ₹2,50,000"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Claim Reason / Notes</label>
                <textarea
                  rows="3"
                  required
                  value={claimForm.claimReason}
                  onChange={(e) => setClaimForm({ ...claimForm, claimReason: e.target.value })}
                  placeholder="Enter reason for claiming this policy..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500 resize-none"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setSelectedClaim(null)}
                  className="px-4 py-2 rounded-xl text-sm font-semibold bg-slate-800 text-slate-300 hover:bg-slate-700 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 rounded-xl text-sm font-semibold bg-blue-600 text-white hover:bg-blue-500 shadow-lg shadow-blue-600/30 transition cursor-pointer disabled:opacity-50"
                >
                  {submitting ? 'Saving...' : 'Submit Claim'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
