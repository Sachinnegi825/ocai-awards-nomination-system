import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { getErrorMessage } from '../api';
import { StatusBadge } from '../components/StatusBadge';
import { useAuth } from '../context/AuthContext';

export function MyNominations() {
  const { user } = useAuth();
  const [nominations, setNominations] = useState([]);
  const [quota, setQuota] = useState({ used: 0, max: 2, remaining: 2 });
  const [statusFilter, setStatusFilter] = useState('all');
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    api
      .get('/nominations/me', {
        params: { status: statusFilter !== 'all' ? statusFilter : undefined },
      })
      .then((res) => {
        setNominations(res.data.data.nominations);
        setQuota(res.data.data.quota);
      })
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [statusFilter]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E8E2D9] bg-white p-6">
        <div>
          <h1 className="text-2xl font-bold text-[#1C1917]">Welcome, {user?.name}</h1>
          <p className="mt-1 text-sm text-[#6B625B]">
            Categories used: <strong className="text-[#1C1917]">{quota.used} / {quota.max}</strong>
          </p>
        </div>
        {quota.remaining > 0 && (
          <Link
            to="/nominate"
            className="rounded-lg bg-[#FF4D2D] px-4 py-2 text-sm font-semibold text-white hover:bg-[#E03E1F]"
          >
            + New Nomination
          </Link>
        )}
      </div>

      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-bold text-[#1C1917]">My Nominations</h2>
        <div className="flex gap-2">
          {['all', 'Pending', 'Accepted', 'Rejected'].map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStatusFilter(s)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                statusFilter === s
                  ? 'bg-[#FF4D2D] text-white'
                  : 'border border-[#E8E2D9] bg-white text-[#6B625B]'
              }`}
            >
              {s === 'all' ? 'All' : s}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="mb-4 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="space-y-3 rounded-2xl border border-[#E8E2D9] bg-white p-5">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-12 animate-pulse rounded-lg bg-[#FAF8F5]" />
          ))}
        </div>
      ) : nominations.length === 0 ? (
        <div className="rounded-2xl border border-[#E8E2D9] bg-white p-10 text-center text-sm text-[#6B625B]">
          No nominations found.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[#E8E2D9] bg-white">
          <table className="min-w-full divide-y divide-[#E8E2D9] text-left text-sm">
            <thead className="bg-[#FAF8F5] text-xs font-semibold uppercase text-[#6B625B]">
              <tr>
                <th className="px-5 py-3">Nomination ID</th>
                <th className="px-5 py-3">Award Title</th>
                <th className="px-5 py-3">Nominee</th>
                <th className="px-5 py-3">Date</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8E2D9]">
              {nominations.map((nom) => (
                <tr key={nom._id}>
                  <td className="px-5 py-3.5 font-mono text-xs font-semibold text-[#FF4D2D]">
                    {nom.nominationId}
                  </td>
                  <td className="px-5 py-3.5 font-medium text-[#1C1917]">{nom.award?.title}</td>
                  <td className="px-5 py-3.5">
                    <p className="font-medium text-[#1C1917]">{nom.nomineeName}</p>
                    <p className="text-xs text-[#6B625B]">
                      {nom.email} • {nom.ageGroup} yrs
                    </p>
                  </td>
                  <td className="px-5 py-3.5 text-[#6B625B]">
                    {new Date(nom.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-5 py-3.5">
                    <StatusBadge status={nom.status} />
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => setSelected(nom)}
                      className="rounded-lg border border-[#E8E2D9] px-3 py-1 text-xs font-semibold text-[#1C1917] hover:bg-[#FAF8F5]"
                    >
                      View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1917]/40 p-4">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#E8E2D9] bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between border-b border-[#E8E2D9] pb-3">
              <div>
                <p className="font-mono text-xs font-semibold text-[#FF4D2D]">
                  {selected.nominationId}
                </p>
                <h3 className="text-lg font-bold text-[#1C1917]">{selected.award?.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded-lg border border-[#E8E2D9] px-2.5 py-1 text-xs font-semibold text-[#6B625B]"
              >
                Close
              </button>
            </div>
            <div className="mt-4 space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-[#6B625B]">Status:</span>
                <StatusBadge status={selected.status} />
              </div>
              {selected.adminRemarks && (
                <div className="rounded-xl border border-[#E8E2D9] bg-[#FAF8F5] p-3 text-xs">
                  <strong>Admin Remarks:</strong> {selected.adminRemarks}
                </div>
              )}
              <p>
                <strong>Nominee:</strong> {selected.nomineeName} ({selected.ageGroup} yrs)
              </p>
              <p>
                <strong>Contact:</strong> {selected.email} • {selected.mobile}
              </p>
              {selected.guardian && (
                <div className="rounded-xl border border-[#FF4D2D]/20 bg-[#FF4D2D]/5 p-3 text-xs">
                  <strong>Guardian ({selected.guardian.relationship}):</strong>{' '}
                  {selected.guardian.name} • {selected.guardian.mobile}
                </div>
              )}
              <p className="text-[#6B625B]">{selected.biography}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
