import React, { useMemo, useState } from 'react';
import {
  Users,
  FileText,
  FileCheck,
  IndianRupee,
  TrendingUp,
  PieChart,
  BarChart3,
  UserCheck,
  Briefcase
} from 'lucide-react';

const PERIODS = [
  { id: 'day', label: 'Per Day' },
  { id: 'week', label: 'Per Week' },
  { id: 'month', label: 'Per Month' },
  { id: 'year', label: 'Per Year' },
  { id: 'total', label: 'Total' }
];

const CLAIM_STATUS_CONFIG = [
  { key: 'Active - Eligible for Claim', label: 'Eligible', color: '#64748b' },
  { key: 'Claimed', label: 'Claimed', color: '#3b82f6' },
  { key: 'Under Review', label: 'Under Review', color: '#f59e0b' },
  { key: 'Approved', label: 'Approved', color: '#10b981' },
  { key: 'Rejected', label: 'Rejected', color: '#f43f5e' }
];

const ACTIVE_CLAIM_STATUSES = ['Claimed', 'Under Review', 'Approved', 'Rejected'];

const parseDate = (value) => {
  if (!value) return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
};

const parseAmount = (value) => {
  if (!value) return 0;
  const numeric = String(value).replace(/[^0-9.]/g, '');
  const parsed = parseFloat(numeric);
  return Number.isFinite(parsed) ? parsed : 0;
};

const formatINR = (amount) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(amount || 0);
};

const getPeriodStart = (period, now) => {
  const start = new Date(now);
  if (period === 'day') {
    start.setHours(0, 0, 0, 0);
    return start;
  }
  if (period === 'week') {
    start.setHours(0, 0, 0, 0);
    start.setDate(start.getDate() - 6);
    return start;
  }
  if (period === 'month') {
    start.setHours(0, 0, 0, 0);
    start.setDate(start.getDate() - 29);
    return start;
  }
  if (period === 'year') {
    start.setMonth(start.getMonth() - 11, 1);
    start.setHours(0, 0, 0, 0);
    return start;
  }
  return null;
};

const buildBuckets = (period, now) => {
  const buckets = [];

  if (period === 'day') {
    const dayStart = new Date(now);
    dayStart.setHours(0, 0, 0, 0);
    for (let h = 0; h < 24; h += 4) {
      const start = new Date(dayStart);
      start.setHours(h, 0, 0, 0);
      const end = new Date(dayStart);
      end.setHours(h + 4, 0, 0, 0);
      buckets.push({
        label: `${String(h).padStart(2, '0')}h`,
        start,
        end,
        customers: 0,
        policies: 0,
        claims: 0
      });
    }
    return buckets;
  }

  if (period === 'week') {
    for (let i = 6; i >= 0; i--) {
      const start = new Date(now);
      start.setHours(0, 0, 0, 0);
      start.setDate(start.getDate() - i);
      const end = new Date(start);
      end.setDate(end.getDate() + 1);
      buckets.push({
        label: start.toLocaleDateString('en-IN', { weekday: 'short' }),
        start,
        end,
        customers: 0,
        policies: 0,
        claims: 0
      });
    }
    return buckets;
  }

  if (period === 'month') {
    for (let i = 5; i >= 0; i--) {
      const start = new Date(now);
      start.setHours(0, 0, 0, 0);
      start.setDate(start.getDate() - (i * 5 + 4));
      const end = new Date(start);
      end.setDate(end.getDate() + 5);
      buckets.push({
        label: start.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }),
        start,
        end,
        customers: 0,
        policies: 0,
        claims: 0
      });
    }
    return buckets;
  }

  // year and total -> last 12 months
  for (let i = 11; i >= 0; i--) {
    const start = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const end = new Date(now.getFullYear(), now.getMonth() - i + 1, 1);
    buckets.push({
      label: start.toLocaleDateString('en-IN', { month: 'short' }),
      start,
      end,
      customers: 0,
      policies: 0,
      claims: 0
    });
  }
  return buckets;
};

export default function DashboardAnalyticsPanel({
  role = 'admin',
  customers = [],
  claims = [],
  agents = [],
  employees = []
}) {
  const [period, setPeriod] = useState('total');
  const [hoveredBucket, setHoveredBucket] = useState(null);

  const analytics = useMemo(() => {
    const now = new Date();
    const periodStart = getPeriodStart(period, now);

    const inPeriod = (dateVal) => {
      if (!periodStart) return true;
      const d = parseDate(dateVal);
      if (!d) return false;
      return d >= periodStart && d <= now;
    };

    const filteredCustomers = customers.filter((c) =>
      inPeriod(c.registeredDate || c.registered_date || c.created_at)
    );

    const filteredPolicies = claims.filter((p) =>
      inPeriod(p.createdAt || p.created_at)
    );

    const filteredClaims = claims.filter(
      (p) =>
        ACTIVE_CLAIM_STATUSES.includes(p.claimStatus) &&
        inPeriod(p.claimedAt || p.createdAt)
    );

    const approvedValue = filteredClaims
      .filter((c) => c.claimStatus === 'Approved' || c.claimStatus === 'Claimed')
      .reduce((sum, c) => sum + parseAmount(c.claimAmount), 0);

    const filteredAgents = agents.filter((a) => inPeriod(a.joinedDate || a.created_at));
    const filteredEmployees = employees.filter((e) => inPeriod(e.joinedDate || e.created_at));

    // Time-series buckets
    const buckets = buildBuckets(period, now);
    const placeInBucket = (dateVal, field) => {
      const d = parseDate(dateVal);
      if (!d) return;
      for (const b of buckets) {
        if (d >= b.start && d < b.end) {
          b[field] += 1;
          break;
        }
      }
    };

    customers.forEach((c) =>
      placeInBucket(c.registeredDate || c.registered_date || c.created_at, 'customers')
    );
    claims.forEach((p) => {
      placeInBucket(p.createdAt || p.created_at, 'policies');
      if (ACTIVE_CLAIM_STATUSES.includes(p.claimStatus)) {
        placeInBucket(p.claimedAt || p.createdAt, 'claims');
      }
    });

    const maxBucketValue = Math.max(
      1,
      ...buckets.flatMap((b) => [b.customers, b.policies, b.claims])
    );

    // Claim status donut data (based on filtered policies)
    const statusCounts = CLAIM_STATUS_CONFIG.map((cfg) => ({
      ...cfg,
      count: filteredPolicies.filter((p) => p.claimStatus === cfg.key).length
    }));
    const totalForDonut = statusCounts.reduce((sum, s) => sum + s.count, 0);

    // Category breakdown
    const categoryMap = {};
    filteredPolicies.forEach((p) => {
      const cat = (p.category || 'OTHER').toUpperCase();
      categoryMap[cat] = (categoryMap[cat] || 0) + 1;
    });
    const categories = Object.entries(categoryMap)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);
    const maxCategory = Math.max(1, ...categories.map((c) => c.count));

    return {
      filteredCustomers,
      filteredPolicies,
      filteredClaims,
      filteredAgents,
      filteredEmployees,
      approvedValue,
      buckets,
      maxBucketValue,
      statusCounts,
      totalForDonut,
      categories,
      maxCategory
    };
  }, [period, customers, claims, agents, employees]);

  const activePeriodLabel = PERIODS.find((p) => p.id === period)?.label || 'Total';

  // Donut SVG math
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  let runningOffset = 0;

  return (
    <div className="space-y-6">
      {/* PERIOD FILTER BAR */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="font-semibold text-white flex items-center gap-2">
            <TrendingUp size={18} className="text-blue-400" />
            {role === 'admin' ? 'Admin' : 'Agent'} Statistics Overview
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Showing live PostgreSQL metrics for <strong className="text-blue-400">{activePeriodLabel}</strong>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800">
          {PERIODS.map((p) => {
            const isActive = period === p.id;
            return (
              <button
                key={p.id}
                onClick={() => setPeriod(p.id)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/70'
                }`}
              >
                {p.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* KPI STAT CARDS */}
      <div className={`grid grid-cols-1 sm:grid-cols-2 ${role === 'admin' ? 'xl:grid-cols-3' : 'xl:grid-cols-4'} gap-4`}>
        <StatCard
          title="Customers"
          value={analytics.filteredCustomers.length}
          subtitle={`${customers.length} total registered`}
          icon={Users}
          accent="blue"
        />
        <StatCard
          title="Policy Applications"
          value={analytics.filteredPolicies.length}
          subtitle={`${claims.length} total applications`}
          icon={FileText}
          accent="amber"
        />
        <StatCard
          title="Claims Processed"
          value={analytics.filteredClaims.length}
          subtitle={`${claims.filter((c) => ACTIVE_CLAIM_STATUSES.includes(c.claimStatus)).length} total claimed`}
          icon={FileCheck}
          accent="emerald"
        />
        <StatCard
          title="Claim Value"
          value={formatINR(analytics.approvedValue)}
          subtitle="Claimed & approved amount"
          icon={IndianRupee}
          accent="purple"
        />
        {role === 'admin' && (
          <>
            <StatCard
              title="Agents"
              value={analytics.filteredAgents.length}
              subtitle={`${agents.length} total agents`}
              icon={UserCheck}
              accent="cyan"
            />
            <StatCard
              title="Employees"
              value={analytics.filteredEmployees.length}
              subtitle={`${employees.length} total employees`}
              icon={Briefcase}
              accent="rose"
            />
          </>
        )}
      </div>

      {/* CHARTS GRID */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* GROUPED BAR CHART */}
        <div className="xl:col-span-2 bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl flex flex-col">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <h4 className="font-semibold text-white flex items-center gap-2 text-sm">
              <BarChart3 size={16} className="text-blue-400" />
              Activity Trend ({activePeriodLabel})
            </h4>
            <div className="flex items-center gap-4 text-[11px] text-slate-400">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-blue-500 inline-block" /> Customers
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-amber-400 inline-block" /> Policies
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-emerald-400 inline-block" /> Claims
              </span>
            </div>
          </div>

          <div className="flex-1 flex items-end gap-2 sm:gap-3 h-56 pt-4 pb-2 px-1 border-b border-slate-800">
            {analytics.buckets.map((b, idx) => {
              const custH = Math.round((b.customers / analytics.maxBucketValue) * 100);
              const polH = Math.round((b.policies / analytics.maxBucketValue) * 100);
              const claimH = Math.round((b.claims / analytics.maxBucketValue) * 100);
              const isHovered = hoveredBucket === idx;
              return (
                <div
                  key={`${b.label}-${idx}`}
                  onMouseEnter={() => setHoveredBucket(idx)}
                  onMouseLeave={() => setHoveredBucket(null)}
                  className="flex-1 h-full flex flex-col justify-end items-center relative group"
                >
                  {isHovered && (
                    <div className="absolute -top-2 -translate-y-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-[10px] text-slate-200 whitespace-nowrap z-10 shadow-xl pointer-events-none">
                      <p className="font-bold text-white mb-0.5">{b.label}</p>
                      <p className="text-blue-400">Customers: {b.customers}</p>
                      <p className="text-amber-400">Policies: {b.policies}</p>
                      <p className="text-emerald-400">Claims: {b.claims}</p>
                    </div>
                  )}
                  <div className="w-full h-full flex items-end justify-center gap-0.5 sm:gap-1 px-0.5">
                    <div
                      style={{ height: `${b.customers > 0 ? Math.max(custH, 6) : 2}%` }}
                      className="flex-1 max-w-3 bg-blue-500/90 group-hover:bg-blue-400 rounded-t transition-all duration-300"
                    />
                    <div
                      style={{ height: `${b.policies > 0 ? Math.max(polH, 6) : 2}%` }}
                      className="flex-1 max-w-3 bg-amber-400/90 group-hover:bg-amber-300 rounded-t transition-all duration-300"
                    />
                    <div
                      style={{ height: `${b.claims > 0 ? Math.max(claimH, 6) : 2}%` }}
                      className="flex-1 max-w-3 bg-emerald-400/90 group-hover:bg-emerald-300 rounded-t transition-all duration-300"
                    />
                  </div>
                </div>
              );
            })}
          </div>
          <div className="flex gap-2 sm:gap-3 px-1 pt-2">
            {analytics.buckets.map((b, idx) => (
              <div key={`lbl-${b.label}-${idx}`} className="flex-1 text-center text-[10px] text-slate-400 truncate">
                {b.label}
              </div>
            ))}
          </div>
        </div>

        {/* DONUT CHART */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl flex flex-col">
          <h4 className="font-semibold text-white flex items-center gap-2 text-sm mb-4">
            <PieChart size={16} className="text-emerald-400" />
            Claim Status Breakdown
          </h4>

          <div className="flex-1 flex flex-col items-center justify-center">
            <div className="relative w-36 h-36">
              <svg viewBox="0 0 140 140" className="w-full h-full -rotate-90">
                <circle
                  cx="70"
                  cy="70"
                  r={radius}
                  fill="none"
                  stroke="#1e293b"
                  strokeWidth="16"
                />
                {analytics.totalForDonut > 0 &&
                  analytics.statusCounts.map((s) => {
                    if (s.count === 0) return null;
                    const strokeLength = (s.count / analytics.totalForDonut) * circumference;
                    const dashOffset = -runningOffset;
                    runningOffset += strokeLength;
                    return (
                      <circle
                        key={s.key}
                        cx="70"
                        cy="70"
                        r={radius}
                        fill="none"
                        stroke={s.color}
                        strokeWidth="16"
                        strokeDasharray={`${strokeLength} ${circumference - strokeLength}`}
                        strokeDashoffset={dashOffset}
                        className="transition-all duration-500"
                      />
                    );
                  })}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-bold text-white">{analytics.totalForDonut}</span>
                <span className="text-[10px] text-slate-400 uppercase tracking-wider">Policies</span>
              </div>
            </div>

            <div className="w-full mt-5 space-y-2">
              {analytics.statusCounts.map((s) => {
                const pct =
                  analytics.totalForDonut > 0
                    ? Math.round((s.count / analytics.totalForDonut) * 100)
                    : 0;
                return (
                  <div key={s.key} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2 text-slate-300">
                      <span className="w-2.5 h-2.5 rounded-full inline-block" style={{ backgroundColor: s.color }} />
                      <span>{s.label}</span>
                    </div>
                    <span className="font-mono text-slate-400">
                      <strong className="text-white">{s.count}</strong> ({pct}%)
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* CATEGORY BREAKDOWN */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl">
        <h4 className="font-semibold text-white text-sm mb-4">
          Policies by Category ({activePeriodLabel})
        </h4>
        {analytics.categories.length === 0 ? (
          <p className="text-xs text-slate-500 py-4 text-center">
            No policy applications found for the selected time range.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {analytics.categories.map((cat) => {
              const widthPct = Math.round((cat.count / analytics.maxCategory) * 100);
              return (
                <div key={cat.name} className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="font-semibold text-slate-200">{cat.name}</span>
                    <span className="text-blue-400 font-mono">{cat.count} policies</span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                    <div
                      style={{ width: `${Math.max(widthPct, 6)}%` }}
                      className="h-full bg-gradient-to-r from-blue-600 to-cyan-400 rounded-full transition-all duration-500"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

const ACCENT_CLASSES = {
  blue: 'bg-blue-500/15 text-blue-400 border-blue-500/30',
  amber: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
  emerald: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
  purple: 'bg-purple-500/15 text-purple-400 border-purple-500/30',
  cyan: 'bg-cyan-500/15 text-cyan-400 border-cyan-500/30',
  rose: 'bg-rose-500/15 text-rose-400 border-rose-500/30'
};

function StatCard({ title, value, subtitle, icon: Icon, accent = 'blue' }) {
  return (
    <div className="bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-xl p-5 transition shadow-lg">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">{title}</p>
          <p className="text-2xl font-bold text-white mt-1.5">{value}</p>
          <p className="text-[11px] text-slate-500 mt-1">{subtitle}</p>
        </div>
        <div className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${ACCENT_CLASSES[accent]}`}>
          <Icon size={20} />
        </div>
      </div>
    </div>
  );
}
