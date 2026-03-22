import { Link } from 'react-router-dom';
import { Crown, Mail, Phone, MapPin, Instagram, Twitter, Facebook } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-dark-800 border-t border-white/5 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="md:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-gradient-gold flex items-center justify-center">
                <Crown className="w-4 h-4 text-dark-900" />
              </div>
              <span className="font-display text-xl font-semibold text-white">LuxeStay</span>
            </div>
            <p className="text-white/40 text-sm leading-relaxed">
              Experience unparalleled luxury and comfort at our premium hotel. Your perfect stay awaits.
            </p>
            <div className="flex gap-3 mt-4">
              {[Instagram, Twitter, Facebook].map((Icon, i) => (
                <a key={i} href="#" className="w-9 h-9 rounded-lg bg-white/5 flex items-center justify-center hover:bg-primary-500/20 hover:text-primary-400 text-white/50 transition-all">
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-white font-semibold mb-4">Quick Links</h4>
            <ul className="space-y-2">
              {[{ label: 'Home', to: '/' }, { label: 'Rooms & Suites', to: '/rooms' }, { label: 'My Bookings', to: '/dashboard' }].map(({ label, to }) => (
                <li key={to}>
                  <Link to={to} className="text-white/40 hover:text-primary-400 text-sm transition-colors">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Room Types */}
          <div>
            <h4 className="text-white font-semibold mb-4">Room Types</h4>
            <ul className="space-y-2">
              {[{ label: 'Single Rooms', to: '/rooms/Single' }, { label: 'Double Rooms', to: '/rooms/Double' }, { label: 'Family Suites', to: '/rooms/Family' }].map(({ label, to }) => (
                <li key={to}>
                  <Link to={to} className="text-white/40 hover:text-primary-400 text-sm transition-colors">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-white font-semibold mb-4">Contact Us</h4>
            <ul className="space-y-3">
              {[
                { Icon: MapPin, text: '123 Luxury Avenue, Mumbai, India' },
                { Icon: Phone, text: '+91 98765 43210' },
                { Icon: Mail, text: 'info@luxestay.com' },
              ].map(({ Icon, text }, i) => (
                <li key={i} className="flex items-start gap-2 text-white/40 text-sm">
                  <Icon className="w-4 h-4 text-primary-500 mt-0.5 flex-shrink-0" />
                  {text}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="border-t border-white/5 mt-10 pt-6 text-center text-white/30 text-sm">
          © {new Date().getFullYear()} LuxeStay Hotel. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
