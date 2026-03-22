import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { SignInButton, SignedIn, SignedOut, UserButton, useUser } from '@clerk/clerk-react';
import { Menu, X, Crown } from 'lucide-react';
import { userAPI } from '../services/api';
import { useAuth } from '@clerk/clerk-react';

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [userRole, setUserRole] = useState(null);
  const { isSignedIn } = useUser();
  const { getToken } = useAuth();
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const fetchRole = async () => {
      if (isSignedIn) {
        try {
          const token = await getToken();
          const { data } = await userAPI.getMe(token);
          setUserRole(data.data?.role);
        } catch {
          setUserRole('user');
        }
      }
    };
    fetchRole();
  }, [isSignedIn, getToken]);

  const navLinks = [
    { label: 'Home', to: '/' },
    { label: 'Rooms', to: '/rooms' },
    { label: 'My Bookings', to: '/dashboard', auth: true },
    ...(userRole === 'admin' ? [{ label: 'Admin', to: '/admin', auth: true }] : []),
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled ? 'glass shadow-2xl shadow-black/20' : 'bg-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 md:h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 group">
            <div className="w-8 h-8 rounded-lg bg-gradient-gold flex items-center justify-center">
              <Crown className="w-4 h-4 text-dark-900" />
            </div>
            <span className="font-display text-xl font-semibold text-white group-hover:text-primary-400 transition-colors">
              LuxeStay
            </span>
          </Link>

          {/* Desktop Links */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map(({ label, to, auth }) =>
              !auth || isSignedIn ? (
                <Link
                  key={to}
                  to={to}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                    isActive(to)
                      ? 'text-primary-400 bg-primary-500/10'
                      : 'text-white/70 hover:text-white hover:bg-white/5'
                  }`}
                >
                  {label}
                </Link>
              ) : null
            )}
          </div>

          {/* Auth Controls & Mobile Toggle */}
          <div className="flex items-center gap-3 sm:gap-4">
            <SignedOut>
              <SignInButton mode="modal">
                <button className="btn-primary text-xs sm:text-sm py-1.5 px-3 sm:py-2 sm:px-5">Sign In</button>
              </SignInButton>
            </SignedOut>
            <SignedIn>
              <UserButton
                appearance={{
                  elements: {
                    avatarBox: 'w-8 h-8 md:w-9 md:h-9 ring-2 ring-primary-500/50',
                  },
                }}
              />
            </SignedIn>

            {/* Mobile Toggle */}
            <button
              className="md:hidden text-white/80 hover:text-white ml-2"
              onClick={() => setIsOpen(!isOpen)}
            >
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="md:hidden glass border-t border-white/5 animate-fade-in">
          <div className="px-4 py-4 space-y-2">
            {navLinks.map(({ label, to, auth }) =>
              !auth || isSignedIn ? (
                <Link
                  key={to}
                  to={to}
                  onClick={() => setIsOpen(false)}
                  className={`block px-4 py-3 rounded-xl text-sm font-medium ${
                    isActive(to)
                      ? 'text-primary-400 bg-primary-500/10'
                      : 'text-white/70'
                  }`}
                >
                  {label}
                </Link>
              ) : null
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
