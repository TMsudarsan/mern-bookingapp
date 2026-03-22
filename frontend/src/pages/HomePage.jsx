import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Search, Calendar, Users, ArrowRight, Star, Shield, Award, Clock } from 'lucide-react';
import { roomAPI } from '../services/api';
import RoomCard from '../components/RoomCard';
import LoadingSkeleton from '../components/LoadingSkeleton';

export default function HomePage() {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchForm, setSearchForm] = useState({ checkIn: '', checkOut: '', guests: 1 });
  const navigate = useNavigate();
   const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  useEffect(() => {
    const fetchRooms = async () => {
      try {
        const { data } = await roomAPI.getAll();
        setRooms(data.data || []);
      } catch (err) {
        console.error('Failed to fetch rooms:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchRooms();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(`/rooms?checkIn=${searchForm.checkIn}&checkOut=${searchForm.checkOut}&guests=${searchForm.guests}`);
  };

  const features = [
    { Icon: Shield, title: 'Secure Booking', desc: 'Your data & payments are 100% secure' },
    { Icon: Award, title: 'Premium Quality', desc: 'Handpicked amenities for your comfort' },
    { Icon: Clock, title: '24/7 Service', desc: 'Round-the-clock support for all guests' },
    { Icon: Star, title: 'Top Rated', desc: 'Consistently rated 5-stars by guests' },
  ];

  const today = new Date().toISOString().split('T')[0];

  return (
    <div>
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        {/* Background */}
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=1920&auto=format&fit=crop"
            alt="Luxury Hotel"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-dark-900/70 via-dark-900/50 to-dark-900" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-16 text-center">
          {/* Badge */}
          
          <h1 className="text-5xl md:text-7xl font-display font-bold text-white mb-6 animate-slide-up leading-tight">
            Experience Pure
            <span className="block bg-gradient-to-r from-primary-400 to-primary-600 bg-clip-text text-transparent">
              Luxury & Comfort
            </span>
          </h1>
          <p className="text-white/60 text-lg md:text-xl max-w-2xl mx-auto mb-10 animate-fade-in">
            Discover our exquisite rooms and suites, crafted for those who demand the finest in hospitality.
          </p>

          {/* Booking Search Widget */}
          <form
            onSubmit={handleSearch}
            className="glass rounded-2xl p-4 md:p-6 max-w-3xl mx-auto animate-slide-up"
          >
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-left">
                <label className="label">Check-in</label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                  <input
                    type="date"
                    min={today}
                    value={searchForm.checkIn}
                    onChange={(e) => setSearchForm({ ...searchForm, checkIn: e.target.value })}
                    className="input pl-10"
                    required
                  />
                </div>
              </div>
              <div className="text-left">
                <label className="label">Check-out</label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                  <input
                    type="date"
                    min={searchForm.checkIn || today}
                    value={searchForm.checkOut}
                    onChange={(e) => setSearchForm({ ...searchForm, checkOut: e.target.value })}
                    className="input pl-10"
                    required
                  />
                </div>
              </div>
              <div className="text-left">
                <label className="label">Guests</label>
                <div className="relative">
                  <Users className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                  <select
                    value={searchForm.guests}
                    onChange={(e) => setSearchForm({ ...searchForm, guests: e.target.value })}
                    className="input pl-10 appearance-none"
                  >
                    {[1, 2, 3, 4, 5, 6].map((n) => (
                      <option key={n} value={n} className="bg-dark-800">{n} {n === 1 ? 'Guest' : 'Guests'}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
            <button type="submit" className="btn-primary w-full mt-4 flex items-center justify-center gap-2">
              <Search className="w-4 h-4" />
              Search Available Rooms
            </button>
          </form>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 bg-dark-800/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {features.map(({ Icon, title, desc }) => (
              <div key={title} className="text-center group">
                <div className="w-12 h-12 rounded-xl bg-primary-500/10 border border-primary-500/20 flex items-center justify-center mx-auto mb-3 group-hover:bg-primary-500/20 transition-colors">
                  <Icon className="w-5 h-5 text-primary-400" />
                </div>
                <h3 className="text-white font-semibold text-sm">{title}</h3>
                <p className="text-white/40 text-xs mt-1">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Room Categories */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <p className="text-primary-400 text-sm font-semibold uppercase tracking-widest mb-2">Our Collection</p>
            <h2 className="section-title">Choose Your Perfect Room</h2>
            <p className="section-subtitle mx-auto text-center">
              From cozy singles to luxurious family suites, we have the perfect space for every traveler.
            </p>
          </div>

          {loading ? (
            <LoadingSkeleton count={3} />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {rooms.map((room) => (
                <RoomCard key={room._id || room.type} room={room} />
              ))}
            </div>
          )}

          <div className="text-center mt-10">
            <Link to="/rooms" className="btn-outline inline-flex items-center gap-2">
              View All Rooms
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="py-20 relative overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=1920&auto=format&fit=crop"
            alt="Hotel Pool"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-dark-900/80" />
        </div>
        <div className="relative z-10 max-w-3xl mx-auto text-center px-4">
          <h2 className="section-title mb-4">Ready for an Unforgettable Stay?</h2>
          <p className="text-white/60 mb-8">Book directly with us and enjoy exclusive benefits — best rates guaranteed.</p>
          <Link to="/rooms" className="btn-primary inline-flex items-center gap-2 text-base px-8 py-4">
            Book Now
            <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>
    </div>
  );
}
