import React, { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';

export default function AdminProtectedRoute({ children }) {
  const token = localStorage.getItem('token');
  const role = localStorage.getItem('role');
  const [status, setStatus] = useState(
    token && role === 'admin' ? 'checking' : 'unauthorized'
  );

  useEffect(() => {
    if (!token || role !== 'admin') {
      localStorage.removeItem('token');
      localStorage.removeItem('role');
      setStatus('unauthorized');
      return;
    }

    let isMounted = true;
    const verifyAdmin = async () => {
      try {
        const response = await fetch('http://localhost:5000/api/admin-auth/verify', {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (!isMounted) return;

        if (response.ok) {
          setStatus('authorized');
        } else {
          localStorage.removeItem('token');
          localStorage.removeItem('role');
          setStatus('unauthorized');
        }
      } catch (err) {
        if (!isMounted) return;
        console.error('Admin session verification failed:', err);
        localStorage.removeItem('token');
        localStorage.removeItem('role');
        setStatus('unauthorized');
      }
    };

    verifyAdmin();
    return () => {
      isMounted = false;
    };
  }, [token, role]);

  if (status === 'unauthorized') {
    return <Navigate to="/admin-login" replace />;
  }

  if (status === 'checking') {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-slate-300 gap-3">
        <div className="w-12 h-12 rounded-2xl bg-blue-600/15 border border-blue-500/30 flex items-center justify-center animate-pulse">
          <ShieldCheck size={24} className="text-blue-400" />
        </div>
        <p className="text-sm font-medium text-slate-400">Verifying admin access...</p>
      </div>
    );
  }

  return children;
}
