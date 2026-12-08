import { useEffect, useState } from 'react';
import api, { getErrorMessage } from '../api';
import { StatusBadge } from '../components/StatusBadge';

export function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);
  const [userNominations, setUserNominations] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    setLoading(true);
    api
      .get('/admin/users', { params: { search: debouncedSearch || undefined } })
      .then((res) => setUsers(res.data.data.users))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [debouncedSearch]);

  async function viewUser(id) {
    try {
      const res = await api.get(`/admin/users/${id}`);
      setSelectedUser(res.data.data.user);
      setUserNominations(res.data.data.nominations);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-[#1C1917]">User Management</h1>
        <div className="flex gap-2">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search users..."
            className="rounded-lg border border-[#E8E2D9] bg-white px-3 py-2 text-sm focus:border-[#FF4D2D] focus:outline-none"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              className="rounded-lg border border-[#E8E2D9] bg-white px-3 py-2 text-sm font-semibold text-[#1C1917] hover:bg-[#FAF8F5]"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="mb-4 rounded-lg bg-rose-50 p-3 text-sm text-rose-700">{error}</div>
      )}

      {loading && users.length === 0 ? (
        <div className="space-y-3 rounded-2xl border border-[#E8E2D9] bg-white p-5">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-12 animate-pulse rounded-lg bg-[#FAF8F5]" />
          ))}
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
                <th className="px-5 py-3">Name</th>
                <th className="px-5 py-3">Email</th>
                <th className="px-5 py-3">Role</th>
                <th className="px-5 py-3">Nominations</th>
                <th className="px-5 py-3 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8E2D9]">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="px-5 py-3.5 font-medium text-[#1C1917]">{u.name}</td>
                  <td className="px-5 py-3.5 text-[#6B625B]">{u.email}</td>
                  <td className="px-5 py-3.5 text-xs font-semibold uppercase text-[#6B625B]">
                    {u.role}
                  </td>
                  <td className="px-5 py-3.5 font-semibold text-[#1C1917]">{u.nominationCount}</td>
                  <td className="px-5 py-3.5 text-right">
                    <button
                      onClick={() => viewUser(u.id)}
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

      {selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1917]/40 p-4">
          <div className="w-full max-w-lg rounded-2xl border border-[#E8E2D9] bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between border-b border-[#E8E2D9] pb-3">
              <div>
                <h2 className="text-lg font-bold text-[#1C1917]">{selectedUser.name}</h2>
                <p className="text-xs text-[#6B625B]">{selectedUser.email}</p>
              </div>
              <button onClick={() => setSelectedUser(null)} className="text-sm text-[#6B625B]">
                Close
              </button>
            </div>
            <div className="mt-4 space-y-2">
              <h3 className="text-sm font-bold text-[#1C1917]">
                Nominations ({userNominations.length})
              </h3>
              {userNominations.length === 0 ? (
                <p className="text-sm text-[#6B625B]">No nominations submitted.</p>
              ) : (
                userNominations.map((nom) => (
                  <div
                    key={nom._id}
                    className="flex items-center justify-between rounded-xl border border-[#E8E2D9] p-3 text-sm"
                  >
                    <div>
                      <p className="font-mono text-xs font-semibold text-[#FF4D2D]">
                        {nom.nominationId}
                      </p>
                      <p className="font-medium text-[#1C1917]">{nom.award?.title}</p>
                      <p className="text-xs text-[#6B625B]">Nominee: {nom.nomineeName}</p>
                    </div>
                    <StatusBadge status={nom.status} />
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
