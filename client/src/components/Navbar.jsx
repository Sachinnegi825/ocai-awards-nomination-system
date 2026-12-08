import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Award, LogOut, Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  function handleLogout() {
    logout();
    setMenuOpen(false);
    navigate('/');
  }

  const linkClass = ({ isActive }) =>
    `rounded-lg px-3 py-1.5 font-semibold transition ${
      isActive
        ? 'bg-[#FF4D2D]/10 text-[#FF4D2D]'
        : 'text-[#6B625B] hover:bg-[#FAF8F5] hover:text-[#1C1917]'
    }`;

  return (
    <header className="sticky top-0 z-30 border-b border-[#E8E2D9] bg-white">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <Link
          to="/"
          onClick={() => setMenuOpen(false)}
          className="flex items-center gap-2.5 font-bold text-[#1C1917]"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#FF4D2D] text-white">
            <Award className="h-5 w-5" />
          </div>
          <span className="tracking-tight">
            OCAI Awards <span className="text-[#FF4D2D]">2026</span>
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1.5 text-sm md:flex">
          <NavLink to="/" end className={linkClass}>
            Awards
          </NavLink>

          {user?.role === 'user' && (
            <>
              <NavLink to="/nominate" className={linkClass}>
                Nominate
              </NavLink>
              <NavLink to="/my-nominations" className={linkClass}>
                My Nominations
              </NavLink>
            </>
          )}

          {user?.role === 'admin' && (
            <>
              <NavLink to="/admin" end className={linkClass}>
                Dashboard
              </NavLink>
              <NavLink to="/admin/nominations" className={linkClass}>
                Nominations
              </NavLink>
              <NavLink to="/admin/awards" className={linkClass}>
                Awards
              </NavLink>
              <NavLink to="/admin/users" className={linkClass}>
                Users
              </NavLink>
            </>
          )}

          {user ? (
            <button
              onClick={handleLogout}
              className="ml-3 inline-flex items-center gap-1.5 rounded-lg border border-[#E8E2D9] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#1C1917] hover:bg-[#FAF8F5]"
            >
              <LogOut className="h-3.5 w-3.5 text-[#6B625B]" />
              Logout ({user.name.split(' ')[0]})
            </button>
          ) : (
            <div className="ml-3 flex items-center gap-2">
              <Link
                to="/login"
                className="rounded-lg border border-[#E8E2D9] bg-white px-3.5 py-1.5 font-semibold text-[#1C1917] hover:bg-[#FAF8F5]"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="rounded-lg bg-[#FF4D2D] px-4 py-1.5 font-semibold text-white hover:bg-[#E03E1F]"
              >
                Register
              </Link>
            </div>
          )}
        </nav>

        {/* Mobile Menu Toggle */}
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          className="rounded-lg p-1.5 text-[#1C1917] hover:bg-[#FAF8F5] md:hidden"
          aria-label="Toggle menu"
        >
          {menuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile Dropdown */}
      {menuOpen && (
        <div className="border-t border-[#E8E2D9] bg-white px-4 py-3 md:hidden">
          <div className="flex flex-col gap-1 text-sm">
            <NavLink to="/" end onClick={() => setMenuOpen(false)} className={linkClass}>
              Awards
            </NavLink>

            {user?.role === 'user' && (
              <>
                <NavLink to="/nominate" onClick={() => setMenuOpen(false)} className={linkClass}>
                  Nominate
                </NavLink>
                <NavLink
                  to="/my-nominations"
                  onClick={() => setMenuOpen(false)}
                  className={linkClass}
                >
                  My Nominations
                </NavLink>
              </>
            )}

            {user?.role === 'admin' && (
              <>
                <NavLink to="/admin" end onClick={() => setMenuOpen(false)} className={linkClass}>
                  Dashboard
                </NavLink>
                <NavLink
                  to="/admin/nominations"
                  onClick={() => setMenuOpen(false)}
                  className={linkClass}
                >
                  Nominations
                </NavLink>
                <NavLink
                  to="/admin/awards"
                  onClick={() => setMenuOpen(false)}
                  className={linkClass}
                >
                  Awards
                </NavLink>
                <NavLink to="/admin/users" onClick={() => setMenuOpen(false)} className={linkClass}>
                  Users
                </NavLink>
              </>
            )}

            {user ? (
              <button
                onClick={handleLogout}
                className="mt-2 inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#E8E2D9] py-2 text-xs font-semibold text-rose-600"
              >
                <LogOut className="h-3.5 w-3.5" />
                Logout ({user.name.split(' ')[0]})
              </button>
            ) : (
              <div className="mt-2 flex gap-2">
                <Link
                  to="/login"
                  onClick={() => setMenuOpen(false)}
                  className="flex-1 rounded-lg border border-[#E8E2D9] py-2 text-center font-semibold text-[#1C1917]"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMenuOpen(false)}
                  className="flex-1 rounded-lg bg-[#FF4D2D] py-2 text-center font-semibold text-white"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
