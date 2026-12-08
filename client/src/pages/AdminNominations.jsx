import { useEffect, useState } from 'react';
import api, { getErrorMessage } from '../api';
import { StatusBadge } from '../components/StatusBadge';

export function AdminNominations() {
  const [nominations, setNominations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [selected, setSelected] = useState(null);
  const [remarks, setRemarks] = useState('');
  const [updating, setUpdating] = useState(false);
  const [modalError, setModalError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  function loadNominations() {
    setLoading(true);
    setError('');
    api
      .get('/admin/nominations', {
        params: {
          search: debouncedSearch || undefined,
          status: status !== 'all' ? status : undefined,
          page,
          limit: 10,
        },
      })
      .then((res) => {
        setNominations(res.data.data.nominations);
        setTotalPages(res.data.meta?.totalPages || 1);
      })
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    loadNominations();
  }, [debouncedSearch, status, page]);

  async function updateStatus(nextStatus) {
    if (!selected) return;
    setUpdating(true);
    setModalError('');
    try {
      const res = await api.patch(`/admin/nominations/${selected._id}/status`, {
        status: nextStatus,
        adminRemarks: remarks,
      });
      setSuccessMsg(res.data.message || `Nomination marked as ${nextStatus}`);
      setSelected(null);
      loadNominations();
    } catch (err) {
      setModalError(getErrorMessage(err, 'Failed to update nomination status'));
    } finally {
      setUpdating(false);
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold text-[#1C1917]">Nomination Management</h1>

      <div className="mb-5 flex flex-wrap gap-3 rounded-2xl border border-[#E8E2D9] bg-white p-4">
        <input
          type="text"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          placeholder="Search ID, nominee name, or email..."
          className="min-w-[200px] flex-1 rounded-lg border border-[#E8E2D9] px-3 py-2 text-sm focus:border-[#FF4D2D] focus:outline-none"
        />
        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          className="rounded-lg border border-[#E8E2D9] bg-white px-3 py-2 text-sm focus:border-[#FF4D2D] focus:outline-none"
        >
          <option value="all">All Statuses</option>
          <option value="Pending">Pending</option>
          <option value="Accepted">Accepted</option>
          <option value="Rejected">Rejected</option>
        </select>
        <button
          type="button"
          onClick={() => {
            setSearch('');
            setStatus('all');
            setPage(1);
          }}
          className="rounded-lg border border-[#E8E2D9] bg-[#FAF8F5] px-4 py-2 text-sm font-semibold text-[#1C1917] hover:bg-[#E8E2D9]/60"
        >
          Reset
        </button>
      </div>

      {successMsg && (
        <div className="mb-4 flex items-center justify-between rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">
          <span>{successMsg}</span>
          <button
            type="button"
            onClick={() => setSuccessMsg('')}
            className="text-xs font-semibold underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {error && (
        <div className="mb-4 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {loading && nominations.length === 0 ? (
        <div className="space-y-3 rounded-2xl border border-[#E8E2D9] bg-white p-5">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-12 animate-pulse rounded-lg bg-[#FAF8F5]" />
          ))}
        </div>
      ) : !loading && nominations.length === 0 ? (
        <div className="rounded-2xl border border-[#E8E2D9] bg-white p-10 text-center text-sm text-[#6B625B]">
          No nominations match the current filter.
        </div>
      ) : (
        <div
          className={`overflow-x-auto rounded-2xl border border-[#E8E2D9] bg-white transition-opacity duration-200 ${
            loading ? 'opacity-60' : 'opacity-100'
          }`}
        >
          <table className="min-w-full divide-y divide-[#E8E2D9] text-left text-sm">
            <thead className="bg-[#FAF8F5] text-xs font-semibold uppercase text-[#6B625B]">
              <tr>
                <th className="px-5 py-3">ID</th>
                <th className="px-5 py-3">Nominee</th>
                <th className="px-5 py-3">Submitted By</th>
                <th className="px-5 py-3">Award</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8E2D9]">
              {nominations.map((nom) => (
                <tr key={nom._id}>
                  <td className="px-5 py-3.5 font-mono text-xs font-semibold text-[#FF4D2D]">
                    {nom.nominationId}
                  </td>
                  <td className="px-5 py-3.5">
                    <p className="font-medium text-[#1C1917]">{nom.nomineeName}</p>
                    <p className="text-xs text-[#6B625B]">
                      {nom.email} • {nom.ageGroup} yrs
                    </p>
                  </td>
                  <td className="px-5 py-3.5">
                    <p className="font-medium text-[#1C1917]">{nom.nominatedBy?.name || 'User'}</p>
                    <p className="text-xs text-[#6B625B]">{nom.nominatedBy?.email}</p>
                  </td>
                  <td className="px-5 py-3.5 text-[#1C1917]">{nom.award?.title}</td>
                  <td className="px-5 py-3.5">
                    <StatusBadge status={nom.status} />
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => {
                        setSelected(nom);
                        setRemarks(nom.adminRemarks || '');
                        setModalError('');
                      }}
                      className="rounded-lg bg-[#FF4D2D] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#E03E1F]"
                    >
                      Review
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {totalPages > 1 && (
        <div className="mt-4 flex justify-center gap-3">
          <button
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
            className="rounded-lg border border-[#E8E2D9] bg-white px-3 py-1 text-sm font-medium disabled:opacity-50"
          >
            Prev
          </button>
          <span className="text-sm text-[#6B625B]">
            Page {page} of {totalPages}
          </span>
          <button
            disabled={page >= totalPages}
            onClick={() => setPage((p) => p + 1)}
            className="rounded-lg border border-[#E8E2D9] bg-white px-3 py-1 text-sm font-medium disabled:opacity-50"
          >
            Next
          </button>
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
                <h2 className="text-lg font-bold text-[#1C1917]">{selected.nomineeName}</h2>
                <p className="text-xs text-[#6B625B]">{selected.award?.title}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded-lg border border-[#E8E2D9] px-2.5 py-1 text-xs font-semibold text-[#6B625B] hover:bg-[#FAF8F5]"
              >
                Close
              </button>
            </div>

            {modalError && (
              <div className="mt-3 rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
                {modalError}
              </div>
            )}

            <div className="mt-4 space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-[#6B625B]">Current Status:</span>
                <StatusBadge status={selected.status} />
              </div>
              <p>
                <strong>Type:</strong> <span className="capitalize">{selected.nominationType}</span>{' '}
                • <strong>Age:</strong> {selected.ageGroup} yrs
              </p>
              <p>
                <strong>Contact:</strong> {selected.email} • {selected.mobile}
              </p>
              <p>
                <strong>Social URL:</strong>{' '}
                <a
                  href={selected.socialMediaUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="break-all text-[#FF4D2D] underline"
                >
                  {selected.socialMediaUrl}
                </a>
              </p>
              {selected.guardian && (
                <div className="rounded-xl border border-[#FF4D2D]/20 bg-[#FF4D2D]/5 p-3 text-xs">
                  <strong>Guardian ({selected.guardian.relationship}):</strong>{' '}
                  {selected.guardian.name} • {selected.guardian.mobile} •{' '}
                  {selected.guardian.email}
                </div>
              )}
              <div>
                <strong>Biography:</strong>
                <p className="mt-1 whitespace-pre-line text-[#6B625B]">{selected.biography}</p>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold">Admin Remarks</label>
                <textarea
                  rows={3}
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  placeholder="Optional remarks for the nominee..."
                  className="w-full rounded-lg border border-[#E8E2D9] px-3 py-2 text-sm focus:border-[#FF4D2D] focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  disabled={updating}
                  onClick={() => updateStatus('Rejected')}
                  className="rounded-lg bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700 disabled:opacity-50"
                >
                  {updating ? 'Saving...' : 'Reject'}
                </button>
                <button
                  type="button"
                  disabled={updating}
                  onClick={() => updateStatus('Accepted')}
                  className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                >
                  {updating ? 'Saving...' : 'Accept'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
