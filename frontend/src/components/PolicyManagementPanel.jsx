import React, { useState } from 'react';
import { ShieldCheck, Plus, Edit, Trash2, X, CheckCircle2, Image as ImageIcon } from 'lucide-react';

const CATEGORY_DEFAULT_IMAGES = {
  HEALTH: '/policies/health.svg',
  AUTO: '/policies/auto.svg',
  LIFE: '/policies/life.svg',
  PROPERTY: '/policies/property.svg'
};

const getPolicyImage = (policy) => {
  const key = String(policy?.category || '').trim().toUpperCase();
  const fallback = CATEGORY_DEFAULT_IMAGES[key] || '/policies/health.svg';
  if (policy?.imageUrl && String(policy.imageUrl).trim() !== '' && !String(policy.imageUrl).endsWith('.png')) {
    return policy.imageUrl;
  }
  return fallback;
};

const BADGE_PRESETS = [
  { label: 'Rose (Popular / New)', value: 'bg-rose-950/80 text-rose-400 border-rose-800/50' },
  { label: 'Amber (Long Term)', value: 'bg-amber-950/80 text-amber-400 border-amber-800/50' },
  { label: 'Blue (Essential)', value: 'bg-blue-950/80 text-blue-400 border-blue-800/50' },
  { label: 'Emerald (Recommended)', value: 'bg-emerald-950/80 text-emerald-400 border-emerald-800/50' },
  { label: 'Pink (Best Value)', value: 'bg-pink-950/80 text-pink-400 border-pink-800/50' }
];

const EMPTY_FORM = {
  id: '',
  title: '',
  category: 'HEALTH',
  premium: '',
  coverage: '',
  badge: 'NEW',
  badgeColor: BADGE_PRESETS[0].value,
  imageUrl: '',
  featuresText: ''
};

export default function PolicyManagementPanel({
  policies = [],
  loading = false,
  searchTerm = '',
  canManage = false,
  onPoliciesChanged,
  onNotify
}) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);

  const filteredPolicies = policies.filter((p) => {
    const matchesCategory =
      selectedCategory === 'ALL' || (p.category || '').toUpperCase() === selectedCategory;
    const q = (searchTerm || '').toLowerCase();
    if (!q) return matchesCategory;
    const matchesSearch =
      p.id?.toLowerCase().includes(q) ||
      p.title?.toLowerCase().includes(q) ||
      p.category?.toLowerCase().includes(q) ||
      (Array.isArray(p.features) && p.features.some((f) => f.toLowerCase().includes(q)));
    return matchesCategory && matchesSearch;
  });

  const openCreateModal = () => {
    setEditingId(null);
    setFormData(EMPTY_FORM);
    setIsModalOpen(true);
  };

  const openEditModal = (policy) => {
    setEditingId(policy.id);
    setFormData({
      id: policy.id,
      title: policy.title,
      category: policy.category || 'HEALTH',
      premium: policy.premium,
      coverage: policy.coverage,
      badge: policy.badge || 'NEW',
      badgeColor: policy.badgeColor || BADGE_PRESETS[0].value,
      imageUrl: policy.imageUrl || '',
      featuresText: Array.isArray(policy.features) ? policy.features.join('\n') : ''
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    const features = formData.featuresText
      .split(/[\n,]/)
      .map((f) => f.trim())
      .filter(Boolean);

    const payload = {
      id: formData.id.trim().toUpperCase(),
      title: formData.title.trim(),
      category: formData.category.trim().toUpperCase(),
      premium: formData.premium.trim(),
      coverage: formData.coverage.trim(),
      badge: (formData.badge || 'NEW').trim().toUpperCase(),
      badgeColor: formData.badgeColor,
      imageUrl: formData.imageUrl.trim(),
      features
    };

    try {
      const token = localStorage.getItem('token');
      const isEdit = Boolean(editingId);
      const url = isEdit
        ? `/api/policies/${encodeURIComponent(editingId)}`
        : '/api/policies';

      const response = await fetch(url, {
        method: isEdit ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify(payload)
      });

      const data = await response.json();
      if (!response.ok) {
        alert(data.message || 'Failed to save policy.');
        return;
      }

      if (onPoliciesChanged) {
        if (isEdit) {
          onPoliciesChanged(policies.map((p) => (p.id === editingId ? data.policy : p)));
        } else {
          onPoliciesChanged([data.policy, ...policies]);
        }
      }
      if (onNotify) onNotify(data.message);
      setIsModalOpen(false);
    } catch (err) {
      console.error('Policy save error:', err);
      alert('Server error while saving policy.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (policy) => {
    if (!window.confirm(`Are you sure you want to delete policy "${policy.title}" (${policy.id})?`)) {
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(
        `/api/policies/${encodeURIComponent(policy.id)}`,
        {
          method: 'DELETE',
          headers: token ? { Authorization: `Bearer ${token}` } : {}
        }
      );

      const data = await response.json();
      if (!response.ok) {
        alert(data.message || 'Failed to delete policy.');
        return;
      }

      if (onPoliciesChanged) {
        onPoliciesChanged(policies.filter((p) => p.id !== policy.id));
      }
      if (onNotify) onNotify(data.message);
    } catch (err) {
      console.error('Policy delete error:', err);
      alert('Server error while deleting policy.');
    }
  };

  return (
    <>
      <div className="space-y-5">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-wrap justify-between items-center gap-3 shadow-xl">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 mr-2">
              <ShieldCheck size={18} className="text-blue-400" />
              <h3 className="font-semibold text-white">
                Policy Cards ({filteredPolicies.length})
              </h3>
            </div>
            <div className="flex flex-wrap items-center gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800">
              {['ALL', 'HEALTH', 'AUTO', 'LIFE', 'PROPERTY'].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1 rounded-lg text-[11px] font-semibold uppercase transition cursor-pointer ${
                    selectedCategory === cat
                      ? 'bg-blue-600 text-white shadow-sm shadow-blue-600/30'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/70'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {canManage && (
            <button
              onClick={openCreateModal}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg text-xs font-semibold transition shadow-lg shadow-blue-600/20 cursor-pointer"
            >
              <Plus size={15} /> Add Policy Card
            </button>
          )}
        </div>

        {loading ? (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center text-slate-500 text-sm">
            Loading policies from PostgreSQL...
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {canManage && (
              <button
                type="button"
                onClick={openCreateModal}
                className="min-h-[300px] bg-slate-900/50 hover:bg-slate-900 border-2 border-dashed border-slate-700 hover:border-blue-500/80 rounded-2xl p-6 flex flex-col items-center justify-center gap-3 text-slate-400 hover:text-blue-400 transition group cursor-pointer"
              >
                <div className="w-14 h-14 rounded-2xl bg-blue-600/10 border border-blue-500/30 flex items-center justify-center group-hover:scale-105 group-hover:bg-blue-600/20 transition">
                  <Plus size={28} className="text-blue-400" />
                </div>
                <div className="text-center">
                  <p className="text-base font-bold text-white group-hover:text-blue-300 transition">
                    Add New Policy Card
                  </p>
                  <p className="text-xs text-slate-500 mt-1 max-w-[220px]">
                    Click to create a new insurance plan card visible to agents and customers.
                  </p>
                </div>
              </button>
            )}

            {filteredPolicies.map((policy) => (
              <div
                key={policy.id}
                className="bg-slate-900 border border-slate-800 hover:border-blue-500/40 rounded-2xl overflow-hidden flex flex-col justify-between transition duration-200 shadow-xl group"
              >
                <div>
                  {/* POLICY IMAGE SECTION */}
                  <div className="relative h-40 w-full bg-slate-950 overflow-hidden border-b border-slate-800/80">
                    <img
                      src={getPolicyImage(policy)}
                      alt={policy.title}
                      onError={(e) => {
                        const fallback = CATEGORY_DEFAULT_IMAGES[(policy.category || '').toUpperCase()] || '/policies/health.svg';
                        if (!e.currentTarget.src.endsWith(fallback)) {
                          e.currentTarget.src = fallback;
                        }
                      }}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/20 to-transparent" />
                    <div className="absolute top-3 left-3 right-3 flex justify-between items-center gap-2">
                      <span className="text-[10px] font-black uppercase bg-slate-950/85 backdrop-blur-sm text-slate-200 px-3 py-1 rounded-md border border-slate-700/80">
                        {policy.category}
                      </span>
                      <span className={`text-[10px] font-black uppercase px-2.5 py-1 rounded-md border backdrop-blur-sm ${policy.badgeColor}`}>
                        {policy.badge}
                      </span>
                    </div>
                  </div>

                  <div className="p-6 pb-0">
                    <h4 className="text-lg font-bold text-white leading-snug">{policy.title}</h4>
                    <p className="text-[11px] font-mono text-blue-400 mt-1">ID: {policy.id}</p>

                    <div className="bg-slate-950 p-4 rounded-xl my-4 border border-slate-800 flex justify-between items-center">
                      <div>
                        <p className="text-[10px] font-bold uppercase text-slate-500 tracking-wider">Premium</p>
                        <p className="text-xl font-black text-amber-400 mt-0.5">{policy.premium}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-[10px] font-bold uppercase text-slate-500 tracking-wider">Sum Insured</p>
                        <p className="text-base font-bold text-white mt-0.5">{policy.coverage}</p>
                      </div>
                    </div>

                    {Array.isArray(policy.features) && policy.features.length > 0 && (
                      <ul className="space-y-2 mb-5">
                        {policy.features.map((feat, i) => (
                          <li
                            key={`${policy.id}-feat-${i}`}
                            className="flex items-center gap-2 text-xs text-slate-300"
                          >
                            <CheckCircle2 size={14} className="text-emerald-400 shrink-0" />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>

                {canManage && (
                  <div className="px-6 pb-6">
                    <div className="flex items-center gap-2 pt-4 border-t border-slate-800">
                      <button
                        onClick={() => openEditModal(policy)}
                        className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-blue-600 text-slate-200 hover:text-white text-xs font-semibold transition cursor-pointer"
                      >
                        <Edit size={14} /> Edit Card
                      </button>
                      <button
                        onClick={() => handleDelete(policy)}
                        className="flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-red-600 text-slate-200 hover:text-white text-xs font-semibold transition cursor-pointer"
                        title="Delete Policy"
                      >
                        <Trash2 size={14} /> Delete
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}

            {!loading && filteredPolicies.length === 0 && (
              <div className={`bg-slate-900 border border-slate-800 rounded-2xl p-10 text-center text-slate-500 text-sm flex flex-col items-center justify-center ${canManage ? 'md:col-span-1 xl:col-span-2' : 'col-span-full'}`}>
                No policy cards match the current filter.
              </div>
            )}
          </div>
        )}
      </div>

      {/* CREATE / EDIT POLICY MODAL */}
      {isModalOpen && canManage && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden my-8">
            <div className="flex justify-between items-center px-6 py-4 border-b border-slate-800 bg-slate-900/80">
              <h3 className="font-bold text-white text-lg">
                {editingId ? `Edit Policy (${editingId})` : 'Create New Policy'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white cursor-pointer">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Policy ID *</label>
                  <input
                    type="text"
                    required
                    disabled={Boolean(editingId)}
                    value={formData.id}
                    onChange={(e) => setFormData({ ...formData, id: e.target.value })}
                    placeholder="e.g. POL-H3"
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500 disabled:opacity-60 disabled:cursor-not-allowed"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Category *</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                  >
                    <option value="HEALTH">HEALTH</option>
                    <option value="AUTO">AUTO</option>
                    <option value="LIFE">LIFE</option>
                    <option value="PROPERTY">PROPERTY</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Policy Title *</label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g. Family Care Supreme"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Premium *</label>
                  <input
                    type="text"
                    required
                    value={formData.premium}
                    onChange={(e) => setFormData({ ...formData, premium: e.target.value })}
                    placeholder="e.g. ₹2,299/mo"
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Coverage / Sum Insured *</label>
                  <input
                    type="text"
                    required
                    value={formData.coverage}
                    onChange={(e) => setFormData({ ...formData, coverage: e.target.value })}
                    placeholder="e.g. ₹10,00,000"
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Badge Label</label>
                  <input
                    type="text"
                    value={formData.badge}
                    onChange={(e) => setFormData({ ...formData, badge: e.target.value })}
                    placeholder="e.g. POPULAR"
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Badge Style</label>
                  <select
                    value={formData.badgeColor}
                    onChange={(e) => setFormData({ ...formData, badgeColor: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                  >
                    {BADGE_PRESETS.map((preset) => (
                      <option key={preset.value} value={preset.value}>
                        {preset.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">
                  Card Image URL <span className="text-slate-500 normal-case font-normal">(optional — defaults to category banner)</span>
                </label>
                <div className="relative">
                  <ImageIcon size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                  <input
                    type="text"
                    value={formData.imageUrl}
                    onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                    placeholder="https://... or /policies/health.svg"
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-9 pr-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div className="mt-2.5 h-24 w-full rounded-xl overflow-hidden border border-slate-800 bg-slate-950 relative">
                  <img
                    src={formData.imageUrl.trim() || CATEGORY_DEFAULT_IMAGES[formData.category] || '/policies/health.svg'}
                    alt="Policy card preview"
                    onError={(e) => {
                      const fallback = CATEGORY_DEFAULT_IMAGES[formData.category] || '/policies/health.svg';
                      if (!e.currentTarget.src.endsWith(fallback)) {
                        e.currentTarget.src = fallback;
                      }
                    }}
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute bottom-1.5 right-2 text-[10px] font-semibold bg-slate-950/80 text-slate-300 px-2 py-0.5 rounded border border-slate-800">
                    Preview
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">
                  Features (one per line or comma-separated)
                </label>
                <textarea
                  rows="3"
                  value={formData.featuresText}
                  onChange={(e) => setFormData({ ...formData, featuresText: e.target.value })}
                  placeholder={'Cashless Hospitalization\nZero Deductible\nFree Annual Checkup'}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500 resize-none"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-sm font-semibold bg-slate-800 text-slate-300 hover:bg-slate-700 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 rounded-xl text-sm font-semibold bg-blue-600 text-white hover:bg-blue-500 shadow-lg shadow-blue-600/30 transition cursor-pointer disabled:opacity-50"
                >
                  {submitting ? 'Saving...' : editingId ? 'Update Policy' : 'Create Policy'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
