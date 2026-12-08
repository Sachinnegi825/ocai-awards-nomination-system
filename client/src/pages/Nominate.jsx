import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import api, { getErrorMessage } from '../api';
import { useAuth } from '../context/AuthContext';

export function Nominate() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const initialAwardId = searchParams.get('awardId') || '';

  const [awards, setAwards] = useState([]);
  const [quotaUsed, setQuotaUsed] = useState(0);

  const [nominationType, setNominationType] = useState('self');
  const [awardId, setAwardId] = useState(initialAwardId);
  const [nomineeName, setNomineeName] = useState(user?.name || '');
  const [ageGroup, setAgeGroup] = useState('18-25');
  const [mobile, setMobile] = useState(user?.mobile || '');
  const [email, setEmail] = useState(user?.email || '');
  const [socialMediaUrl, setSocialMediaUrl] = useState('');
  const [biography, setBiography] = useState('');

  const [guardian, setGuardian] = useState({
    name: '',
    relationship: 'Parent',
    mobile: '',
    email: '',
  });

  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(null);

  useEffect(() => {
    Promise.all([
      api.get('/awards', { params: { limit: 50 } }),
      api.get('/nominations/me'),
    ])
      .then(([awardsRes, myRes]) => {
        const list = awardsRes.data.data.awards;
        setAwards(list);
        if (!initialAwardId && list.length > 0) {
          setAwardId(list[0]._id);
        }
        setQuotaUsed(myRes.data.data.quota.used);
      })
      .catch((err) => setError(getErrorMessage(err)));
  }, [initialAwardId]);

  function handleTypeChange(type) {
    setNominationType(type);
    if (type === 'self' && user) {
      setNomineeName(user.name);
      setEmail(user.email);
      setMobile(user.mobile || '');
    } else {
      setNomineeName('');
      setEmail('');
      setMobile('');
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const payload = {
        awardId,
        nominationType,
        nomineeName,
        ageGroup,
        mobile,
        email,
        socialMediaUrl,
        biography,
        ...(ageGroup === '8-17' ? { guardian } : {}),
      };

      const res = await api.post('/nominations', payload);
      setSubmitted(res.data.data.nomination);
      setQuotaUsed((q) => q + 1);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to submit nomination'));
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <div className="mx-auto mt-12 max-w-lg px-4">
        <div className="rounded-2xl border border-[#E8E2D9] bg-white p-8 text-center">
          <h1 className="text-2xl font-bold text-[#1C1917]">Nomination Submitted!</h1>
          <p className="mt-2 text-sm text-[#6B625B]">
            Reference ID:{' '}
            <span className="font-mono font-bold text-[#FF4D2D]">{submitted.nominationId}</span>
          </p>
          <p className="mt-1 text-sm text-[#6B625B]">
            Category: <strong className="text-[#1C1917]">{submitted.award?.title}</strong>
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link
              to="/my-nominations"
              className="rounded-lg bg-[#FF4D2D] px-4 py-2 text-sm font-semibold text-white hover:bg-[#E03E1F]"
            >
              View My Nominations
            </Link>
            {quotaUsed < 2 && (
              <button
                onClick={() => {
                  setSubmitted(null);
                  setBiography('');
                  setSocialMediaUrl('');
                }}
                className="rounded-lg border border-[#E8E2D9] bg-white px-4 py-2 text-sm font-semibold text-[#1C1917] hover:bg-[#FAF8F5]"
              >
                Submit Another
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#1C1917]">Submit Nomination</h1>
          <p className="text-sm text-[#6B625B]">Nominate yourself or someone else</p>
        </div>
        <span className="rounded-lg bg-[#FF4D2D]/10 px-3.5 py-1.5 text-sm font-semibold text-[#FF4D2D]">
          Used: {quotaUsed} / 2 categories
        </span>
      </div>

      {quotaUsed >= 2 && (
        <div className="mb-4 rounded-xl border border-[#FF4D2D]/30 bg-[#FF4D2D]/10 p-4 text-sm text-[#1C1917]">
          <strong>Maximum Quota Reached (2 / 2):</strong> You have already submitted nominations
          in 2 distinct award categories.{' '}
          <Link to="/my-nominations" className="font-semibold text-[#FF4D2D] underline">
            View My Nominations
          </Link>{' '}
          or register a new account to submit more.
        </div>
      )}

      {error && (
        <div className="mb-4 rounded-lg bg-rose-50 p-3 text-sm text-rose-700">{error}</div>
      )}

      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-2xl border border-[#E8E2D9] bg-white p-6"
      >
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => handleTypeChange('self')}
            className={`rounded-lg border py-2 text-sm font-semibold ${
              nominationType === 'self'
                ? 'border-[#FF4D2D] bg-[#FF4D2D]/10 text-[#FF4D2D]'
                : 'border-[#E8E2D9] text-[#6B625B]'
            }`}
          >
            Nominate Self
          </button>
          <button
            type="button"
            onClick={() => handleTypeChange('someone')}
            className={`rounded-lg border py-2 text-sm font-semibold ${
              nominationType === 'someone'
                ? 'border-[#FF4D2D] bg-[#FF4D2D]/10 text-[#FF4D2D]'
                : 'border-[#E8E2D9] text-[#6B625B]'
            }`}
          >
            Nominate Someone Else
          </button>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-[#1C1917]">Award Category</label>
          <select
            required
            value={awardId}
            onChange={(e) => setAwardId(e.target.value)}
            className="w-full rounded-lg border border-[#E8E2D9] bg-white px-3 py-2 text-sm focus:border-[#FF4D2D] focus:outline-none"
          >
            <option value="">Select category</option>
            {awards.map((a) => (
              <option key={a._id} value={a._id}>
                {a.title} ({a.eligibleAgeGroups.join(', ')})
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium text-[#1C1917]">Nominee Name</label>
            <input
              type="text"
              required
              value={nomineeName}
              onChange={(e) => setNomineeName(e.target.value)}
              className="w-full rounded-lg border border-[#E8E2D9] px-3 py-2 text-sm focus:border-[#FF4D2D] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-[#1C1917]">Age Group</label>
            <select
              value={ageGroup}
              onChange={(e) => setAgeGroup(e.target.value)}
              className="w-full rounded-lg border border-[#E8E2D9] bg-white px-3 py-2 text-sm focus:border-[#FF4D2D] focus:outline-none"
            >
              <option value="8-17">8–17 years</option>
              <option value="18-25">18–25 years</option>
              <option value="26-40">26–40 years</option>
              <option value="41+">41+ years</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-[#1C1917]">Mobile Number</label>
            <input
              type="tel"
              required
              value={mobile}
              onChange={(e) => setMobile(e.target.value)}
              className="w-full rounded-lg border border-[#E8E2D9] px-3 py-2 text-sm focus:border-[#FF4D2D] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-[#1C1917]">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg border border-[#E8E2D9] px-3 py-2 text-sm focus:border-[#FF4D2D] focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-[#1C1917]">
            Social Media Profile URL
          </label>
          <input
            type="url"
            required
            value={socialMediaUrl}
            onChange={(e) => setSocialMediaUrl(e.target.value)}
            placeholder="https://linkedin.com/in/username"
            className="w-full rounded-lg border border-[#E8E2D9] px-3 py-2 text-sm focus:border-[#FF4D2D] focus:outline-none"
          />
        </div>

        {ageGroup === '8-17' && (
          <div className="space-y-3 rounded-xl border border-[#FF4D2D]/30 bg-[#FF4D2D]/5 p-4">
            <h3 className="text-sm font-bold text-[#1C1917]">
              Parent / Legal Guardian Information (Required for 8–17 yrs)
            </h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <input
                type="text"
                required
                placeholder="Guardian Name"
                value={guardian.name}
                onChange={(e) => setGuardian({ ...guardian, name: e.target.value })}
                className="rounded-lg border border-[#E8E2D9] bg-white px-3 py-2 text-sm focus:border-[#FF4D2D] focus:outline-none"
              />
              <input
                type="text"
                required
                placeholder="Relationship (e.g. Father)"
                value={guardian.relationship}
                onChange={(e) => setGuardian({ ...guardian, relationship: e.target.value })}
                className="rounded-lg border border-[#E8E2D9] bg-white px-3 py-2 text-sm focus:border-[#FF4D2D] focus:outline-none"
              />
              <input
                type="tel"
                required
                placeholder="Guardian Mobile"
                value={guardian.mobile}
                onChange={(e) => setGuardian({ ...guardian, mobile: e.target.value })}
                className="rounded-lg border border-[#E8E2D9] bg-white px-3 py-2 text-sm focus:border-[#FF4D2D] focus:outline-none"
              />
              <input
                type="email"
                required
                placeholder="Guardian Email"
                value={guardian.email}
                onChange={(e) => setGuardian({ ...guardian, email: e.target.value })}
                className="rounded-lg border border-[#E8E2D9] bg-white px-3 py-2 text-sm focus:border-[#FF4D2D] focus:outline-none"
              />
            </div>
          </div>
        )}

        <div>
          <div className="mb-1 flex items-center justify-between">
            <label className="text-sm font-medium text-[#1C1917]">
              Introduction / Short Biography
            </label>
            <span className="text-xs text-[#6B625B]">{biography.trim().length} / 20 min</span>
          </div>
          <textarea
            rows={4}
            required
            minLength={20}
            value={biography}
            onChange={(e) => setBiography(e.target.value)}
            placeholder="Minimum 20 characters..."
            className="w-full rounded-lg border border-[#E8E2D9] px-3 py-2 text-sm focus:border-[#FF4D2D] focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={submitting || quotaUsed >= 2}
          className="w-full rounded-lg bg-[#FF4D2D] py-2.5 text-sm font-semibold text-white hover:bg-[#E03E1F] disabled:opacity-50"
        >
          {submitting ? 'Submitting...' : 'Submit Nomination'}
        </button>
      </form>
    </div>
  );
}
