import { useEffect, useState } from 'react';
import api, { getErrorMessage } from '../api';

const AGE_GROUPS = ['8-17', '18-25', '26-40', '41+'];

export function AdminAwards() {
  const [awards, setAwards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [title, setTitle] = useState('');
  const [categoryGroup, setCategoryGroup] = useState('Technology & Innovation');
  const [description, setDescription] = useState('');
  const [criteriaText, setCriteriaText] = useState('');
  const [eligibleAgeGroups, setEligibleAgeGroups] = useState([...AGE_GROUPS]);
  const [saving, setSaving] = useState(false);
  const [modalError, setModalError] = useState('');
  const [error, setError] = useState('');

  function loadAwards() {
    setLoading(true);
    setError('');
    api
      .get('/admin/awards')
      .then((res) => setAwards(res.data.data.awards))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    loadAwards();
  }, []);

  function openCreate() {
    setEditingId(null);
    setTitle('');
    setCategoryGroup('Technology & Innovation');
    setDescription('');
    setCriteriaText('Open to eligible nominees with verifiable achievements.');
    setEligibleAgeGroups([...AGE_GROUPS]);
    setModalError('');
    setShowForm(true);
  }

  function openEdit(award) {
    setEditingId(award._id);
    setTitle(award.title);
    setCategoryGroup(award.categoryGroup);
    setDescription(award.description);
    setCriteriaText(award.eligibilityCriteria.join('\n'));
    setEligibleAgeGroups(award.eligibleAgeGroups || [...AGE_GROUPS]);
    setModalError('');
    setShowForm(true);
  }

  function toggleAgeGroup(group) {
    setEligibleAgeGroups((prev) =>
      prev.includes(group) ? prev.filter((g) => g !== group) : [...prev, group]
    );
  }

  async function handleSave(e) {
    e.preventDefault();
    setModalError('');
    const eligibilityCriteria = criteriaText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    if (eligibilityCriteria.length === 0) {
      setModalError('Please enter at least one eligibility criterion.');
      return;
    }
    if (eligibleAgeGroups.length === 0) {
      setModalError('Please select at least one eligible age group.');
      return;
    }

    setSaving(true);
    const payload = {
      title,
      categoryGroup,
      description,
      eligibilityCriteria,
      eligibleAgeGroups,
    };

    try {
      if (editingId) {
        await api.patch(`/admin/awards/${editingId}`, payload);
      } else {
        await api.post('/admin/awards', payload);
      }
      setShowForm(false);
      loadAwards();
    } catch (err) {
      setModalError(getErrorMessage(err, 'Failed to save award category'));
    } finally {
      setSaving(false);
    }
  }

  async function toggleStatus(award) {
    setError('');
    try {
      await api.patch(`/admin/awards/${award._id}`, { isActive: !award.isActive });
      loadAwards();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-[#1C1917]">Award Management</h1>
        <button
          type="button"
          onClick={openCreate}
          className="rounded-lg bg-[#FF4D2D] px-4 py-2 text-sm font-semibold text-white hover:bg-[#E03E1F]"
        >
          + New Award
        </button>
      </div>

      {error && (
        <div className="mb-4 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-44 animate-pulse rounded-2xl border border-[#E8E2D9] bg-white" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {awards.map((award) => (
            <div
              key={award._id}
              className="rounded-2xl border border-[#E8E2D9] bg-white p-6"
            >
              <div className="flex items-start justify-between">
                <div>
                  <span className="rounded-lg bg-[#FAF8F5] px-2.5 py-0.5 text-xs font-semibold text-[#6B625B]">
                    {award.categoryGroup}
                  </span>
                  <span
                    className={`ml-2 rounded-lg px-2.5 py-0.5 text-xs font-semibold ${
                      award.isActive
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-[#FAF8F5] text-[#6B625B]'
                    }`}
                  >
                    {award.isActive ? 'Active' : 'Inactive'}
                  </span>
                  <h2 className="mt-2 text-lg font-bold text-[#1C1917]">{award.title}</h2>
                </div>
                <span className="text-xs font-semibold text-[#FF4D2D]">
                  {award.nominationCount} nominations
                </span>
              </div>

              <p className="mt-2 text-sm text-[#6B625B]">{award.description}</p>

              <div className="mt-4 flex gap-2">
                <button
                  type="button"
                  onClick={() => openEdit(award)}
                  className="rounded-lg border border-[#E8E2D9] px-3 py-1.5 text-xs font-semibold text-[#1C1917] hover:bg-[#FAF8F5]"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => toggleStatus(award)}
                  className="rounded-lg border border-[#E8E2D9] px-3 py-1.5 text-xs font-semibold text-[#1C1917] hover:bg-[#FAF8F5]"
                >
                  {award.isActive ? 'Deactivate' : 'Activate'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1917]/40 p-4">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#E8E2D9] bg-white p-6 shadow-xl">
            <h2 className="text-lg font-bold text-[#1C1917]">
              {editingId ? 'Edit Award Category' : 'Create Award Category'}
            </h2>

            {modalError && (
              <div className="mt-3 rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
                {modalError}
              </div>
            )}

            <form onSubmit={handleSave} className="mt-4 space-y-3">
              <input
                type="text"
                required
                placeholder="Award Title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full rounded-lg border border-[#E8E2D9] px-3 py-2 text-sm focus:border-[#FF4D2D] focus:outline-none"
              />
              <input
                type="text"
                required
                placeholder="Category Group (e.g. Creative Arts)"
                value={categoryGroup}
                onChange={(e) => setCategoryGroup(e.target.value)}
                className="w-full rounded-lg border border-[#E8E2D9] px-3 py-2 text-sm focus:border-[#FF4D2D] focus:outline-none"
              />
              <textarea
                rows={3}
                required
                placeholder="Description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full rounded-lg border border-[#E8E2D9] px-3 py-2 text-sm focus:border-[#FF4D2D] focus:outline-none"
              />
              <textarea
                rows={3}
                required
                placeholder="Eligibility criteria (one per line)"
                value={criteriaText}
                onChange={(e) => setCriteriaText(e.target.value)}
                className="w-full rounded-lg border border-[#E8E2D9] px-3 py-2 text-sm focus:border-[#FF4D2D] focus:outline-none"
              />

              <div>
                <p className="mb-1.5 text-xs font-semibold text-[#1C1917]">Eligible Age Groups</p>
                <div className="flex flex-wrap gap-2">
                  {AGE_GROUPS.map((g) => (
                    <label
                      key={g}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#E8E2D9] px-2.5 py-1 text-xs"
                    >
                      <input
                        type="checkbox"
                        checked={eligibleAgeGroups.includes(g)}
                        onChange={() => toggleAgeGroup(g)}
                      />
                      {g} yrs
                    </label>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="rounded-lg border border-[#E8E2D9] px-4 py-2 text-sm font-semibold text-[#1C1917]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-[#FF4D2D] px-4 py-2 text-sm font-semibold text-white hover:bg-[#E03E1F] disabled:opacity-50"
                >
                  {saving ? 'Saving...' : 'Save'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
