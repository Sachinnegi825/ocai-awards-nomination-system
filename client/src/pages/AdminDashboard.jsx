import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { getErrorMessage } from '../api';
import { StatusBadge } from '../components/StatusBadge';

export function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [recent, setRecent] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/admin/dashboard')
      .then((res) => {
        setStats(res.data.data.stats);
        setRecent(res.data.data.recentNominations);
      })
      .catch((err) => setError(getErrorMessage(err)));
  }, []);

  if (error) {
    return <div className="mx-auto max-w-6xl p-6 text-rose-600">{error}</div>;
  }

  if (!stats) {
    return (
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-8">
        <div className="h-8 w-52 animate-pulse rounded bg-white" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {[1, 2, 3, 4, 5].map((n) => (
            <div key={n} className="h-24 animate-pulse rounded-2xl border border-[#E8E2D9] bg-white" />
          ))}
        </div>
        <div className="h-64 animate-pulse rounded-2xl border border-[#E8E2D9] bg-white" />
      </div>
    );
  }

  const cards = [
    { label: 'Registered Users', value: stats.totalUsers },
    { label: 'Total Nominations', value: stats.totalNominations },
    { label: 'Pending', value: stats.pendingNominations },
    { label: 'Accepted', value: stats.acceptedNominations },
    { label: 'Rejected', value: stats.rejectedNominations },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-[#1C1917]">Admin Dashboard</h1>
        <div className="flex gap-2">
          <Link
            to="/admin/nominations"
            className="rounded-lg bg-[#FF4D2D] px-4 py-2 text-sm font-semibold text-white hover:bg-[#E03E1F]"
          >
            Manage Nominations
          </Link>
          <Link
            to="/admin/awards"
            className="rounded-lg border border-[#E8E2D9] bg-white px-4 py-2 text-sm font-semibold text-[#1C1917] hover:bg-[#FAF8F5]"
          >
            Manage Awards
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {cards.map((c) => (
          <div key={c.label} className="rounded-2xl border border-[#E8E2D9] bg-white p-5">
            <p className="text-xs font-semibold uppercase text-[#6B625B]">{c.label}</p>
            <p className="mt-2 text-3xl font-bold text-[#1C1917]">{c.value}</p>
          </div>
        ))}
      </div>

      <div className="mt-8 rounded-2xl border border-[#E8E2D9] bg-white p-6">
        <h2 className="mb-4 text-base font-bold text-[#1C1917]">Recent Nominations</h2>
        <div className="divide-y divide-[#E8E2D9]">
          {recent.map((nom) => (
            <div key={nom._id} className="flex items-center justify-between py-3 text-sm">
              <div>
                <p className="font-semibold text-[#1C1917]">
                  {nom.nomineeName}{' '}
                  <span className="font-mono text-xs text-[#FF4D2D]">({nom.nominationId})</span>
                </p>
                <p className="text-xs text-[#6B625B]">{nom.award?.title}</p>
              </div>
              <StatusBadge status={nom.status} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
