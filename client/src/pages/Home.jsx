import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Search } from 'lucide-react';
import api, { getErrorMessage } from '../api';
import { useAuth } from '../context/AuthContext';

export function Home() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [awards, setAwards] = useState([]);
  const [categoryGroups, setCategoryGroups] = useState([]);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [categoryGroup, setCategoryGroup] = useState('all');
  const [ageGroup, setAgeGroup] = useState('all');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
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
      .get('/awards', {
        params: {
          search: debouncedSearch || undefined,
          categoryGroup: categoryGroup !== 'all' ? categoryGroup : undefined,
          ageGroup: ageGroup !== 'all' ? ageGroup : undefined,
          page,
          limit: 6,
        },
      })
      .then((res) => {
        setAwards(res.data.data.awards);
        setCategoryGroups(res.data.data.categoryGroups);
        setTotalPages(res.data.meta?.totalPages || 1);
      })
      .catch((err) => setError(getErrorMessage(err, 'Failed to load awards')))
      .finally(() => setLoading(false));
  }, [debouncedSearch, categoryGroup, ageGroup, page]);

  function handleNominate(awardId) {
    if (!user) {
      navigate('/login');
      return;
    }
    if (user.role === 'admin') {
      navigate('/admin/awards');
      return;
    }
    navigate(`/nominate?awardId=${awardId}`);
  }

  return (
    <div className="min-h-screen bg-[#FAF8F5]">
      {/* Stitch Editorial Split Hero */}
      <section className="border-b border-[#E8E2D9] bg-white py-12 sm:py-16">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-7">
            <span className="inline-block rounded-lg bg-[#FF4D2D]/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#FF4D2D]">
              2026 Nominations Open
            </span>
            <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-[#1C1917] sm:text-5xl">
              OCAI Awards 2026
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-[#6B625B]">
              Recognizing excellence, creativity, and community leadership. Explore active award
              categories below and nominate yourself or someone inspiring in up to two distinct
              categories.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  if (!user) navigate('/login');
                  else if (user.role === 'admin') navigate('/admin');
                  else navigate('/nominate');
                }}
                className="inline-flex items-center gap-2 rounded-lg bg-[#FF4D2D] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#E03E1F]"
              >
                Start a Nomination
                <ArrowRight className="h-4 w-4" />
              </button>
              <a
                href="#awards-grid"
                className="rounded-lg border border-[#E8E2D9] bg-white px-5 py-2.5 text-sm font-semibold text-[#1C1917] transition hover:bg-[#FAF8F5]"
              >
                Explore Categories
              </a>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-[#E8E2D9] bg-[#FAF8F5] p-6">
              <p className="text-xs font-bold uppercase tracking-wider text-[#6B625B]">
                2026 Cycle Overview
              </p>
              <div className="mt-4 space-y-3">
                <div className="flex items-center justify-between rounded-xl border border-[#E8E2D9] bg-white px-4 py-3">
                  <span className="text-sm font-medium text-[#6B625B]">Nomination Quota</span>
                  <span className="text-sm font-bold text-[#1C1917]">Max 2 Categories / User</span>
                </div>
                <div className="flex items-center justify-between rounded-xl border border-[#E8E2D9] bg-white px-4 py-3">
                  <span className="text-sm font-medium text-[#6B625B]">Youth Eligibility</span>
                  <span className="text-sm font-bold text-[#FF4D2D]">Ages 8–17 (Guardian)</span>
                </div>
                <div className="flex items-center justify-between rounded-xl border border-[#E8E2D9] bg-white px-4 py-3">
                  <span className="text-sm font-medium text-[#6B625B]">Tracking ID</span>
                  <span className="font-mono text-sm font-bold text-[#1C1917]">OCAI-2026-XXXXXX</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Search & Filter Bar + Cards */}
      <section id="awards-grid" className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-7 grid grid-cols-1 gap-3 rounded-2xl border border-[#E8E2D9] bg-white p-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B625B]" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search awards..."
              className="w-full rounded-lg border border-[#E8E2D9] bg-white py-2 pl-9 pr-3 text-sm text-[#1C1917] placeholder:text-[#6B625B] focus:border-[#FF4D2D] focus:outline-none"
            />
          </div>

          <select
            value={categoryGroup}
            onChange={(e) => {
              setCategoryGroup(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-[#E8E2D9] bg-white px-3 py-2 text-sm text-[#1C1917] focus:border-[#FF4D2D] focus:outline-none"
          >
            <option value="all">All Domains</option>
            {categoryGroups.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>

          <select
            value={ageGroup}
            onChange={(e) => {
              setAgeGroup(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-[#E8E2D9] bg-white px-3 py-2 text-sm text-[#1C1917] focus:border-[#FF4D2D] focus:outline-none"
          >
            <option value="all">All Age Groups</option>
            <option value="8-17">8–17 years</option>
            <option value="18-25">18–25 years</option>
            <option value="26-40">26–40 years</option>
            <option value="41+">41+ years</option>
          </select>

          <button
            type="button"
            onClick={() => {
              setSearch('');
              setCategoryGroup('all');
              setAgeGroup('all');
              setPage(1);
            }}
            className="rounded-lg border border-[#E8E2D9] bg-[#FAF8F5] px-4 py-2 text-sm font-semibold text-[#1C1917] hover:bg-[#E8E2D9]/60"
          >
            Reset Filters
          </button>
        </div>

        {error && (
          <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
            {error}
          </div>
        )}

        {loading && awards.length === 0 ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div
                key={n}
                className="flex h-72 animate-pulse flex-col justify-between rounded-2xl border border-[#E8E2D9] bg-white p-6"
              >
                <div className="space-y-3">
                  <div className="h-5 w-28 rounded-lg bg-[#FAF8F5]" />
                  <div className="h-6 w-3/4 rounded bg-[#FAF8F5]" />
                  <div className="h-4 w-full rounded bg-[#FAF8F5]" />
                  <div className="h-4 w-5/6 rounded bg-[#FAF8F5]" />
                </div>
                <div className="h-10 w-full rounded-lg bg-[#FAF8F5]" />
              </div>
            ))}
          </div>
        ) : !loading && awards.length === 0 ? (
          <p className="rounded-2xl border border-[#E8E2D9] bg-white py-12 text-center text-sm text-[#6B625B]">
            No matching award categories found.
          </p>
        ) : (
          <>
            <div
              className={`grid grid-cols-1 gap-6 transition-opacity duration-200 md:grid-cols-2 lg:grid-cols-3 ${
                loading ? 'opacity-60' : 'opacity-100'
              }`}
            >
              {awards.map((award) => (
                <div
                  key={award._id}
                  className="flex flex-col justify-between rounded-2xl border border-[#E8E2D9] bg-white p-6 transition hover:border-[#FF4D2D]"
                >
                  <div>
                    <span className="inline-block rounded-lg bg-[#FF4D2D]/10 px-2.5 py-1 text-xs font-semibold text-[#FF4D2D]">
                      {award.categoryGroup}
                    </span>
                    <h2 className="mt-3 text-lg font-bold text-[#1C1917]">{award.title}</h2>
                    <p className="mt-2 text-sm leading-relaxed text-[#6B625B]">
                      {award.description}
                    </p>

                    <ul className="mt-4 space-y-1.5">
                      {award.eligibilityCriteria.map((item, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-xs text-[#1C1917]">
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#FF4D2D]" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    onClick={() => handleNominate(award._id)}
                    className="mt-6 w-full rounded-lg bg-[#FF4D2D] py-2.5 text-sm font-semibold text-white transition hover:bg-[#E03E1F]"
                  >
                    Nominate Now
                  </button>
                </div>
              ))}
            </div>

            {totalPages > 1 && (
              <div className="mt-8 flex items-center justify-center gap-3">
                <button
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                  className="rounded-lg border border-[#E8E2D9] bg-white px-4 py-1.5 text-sm font-semibold text-[#1C1917] hover:bg-[#FAF8F5] disabled:opacity-50"
                >
                  Prev
                </button>
                <span className="text-sm font-medium text-[#6B625B]">
                  Page {page} of {totalPages}
                </span>
                <button
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => p + 1)}
                  className="rounded-lg border border-[#E8E2D9] bg-white px-4 py-1.5 text-sm font-semibold text-[#1C1917] hover:bg-[#FAF8F5] disabled:opacity-50"
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}
