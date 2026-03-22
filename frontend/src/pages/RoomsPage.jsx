import { useState, useEffect } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import { SlidersHorizontal } from 'lucide-react';
import { roomAPI } from '../services/api';
import RoomCard from '../components/RoomCard';
import LoadingSkeleton from '../components/LoadingSkeleton';

const FILTERS = ['All', 'Single', 'Double', 'Family'];

export default function RoomsPage() {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState('All');
  const [searchParams] = useSearchParams();

  const checkIn = searchParams.get('checkIn');
  const checkOut = searchParams.get('checkOut');
   const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  useEffect(() => {
    const fetchRooms = async () => {
      setLoading(true);
      try {
        const params = {};
        if (checkIn) params.checkIn = checkIn;
        if (checkOut) params.checkOut = checkOut;
        const { data } = await roomAPI.getAll(params);
        setRooms(data.data || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchRooms();
  }, [checkIn, checkOut]);

  const filtered = activeFilter === 'All' ? rooms : rooms.filter((r) => r._id === activeFilter || r.type === activeFilter);

  return (
    <div className="min-h-screen pt-24 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-10">
          <p className="text-primary-400 text-sm font-semibold uppercase tracking-widest mb-2">Our Rooms</p>
          <h1 className="section-title">Find Your Perfect Room</h1>
          {checkIn && checkOut && (
            <p className="text-white/40 text-sm mt-2">
              Showing availability for {new Date(checkIn).toLocaleDateString()} — {new Date(checkOut).toLocaleDateString()}
            </p>
          )}
        </div>

        {/* Filter tabs */}
        <div className="flex items-center gap-2 mb-8">
          <SlidersHorizontal className="w-4 h-4 text-white/40" />
          {FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => setActiveFilter(f)}
              className={`px-5 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
                activeFilter === f
                  ? 'bg-primary-500 text-dark-900'
                  : 'bg-white/5 text-white/60 hover:bg-white/10 hover:text-white'
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        {/* Room Grid */}
        {loading ? (
          <LoadingSkeleton count={3} />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((room) => (
              <RoomCard key={room._id || room.type} room={room} showAvailability={!!(checkIn && checkOut)} />
            ))}
          </div>
        )}

        {!loading && filtered.length === 0 && (
          <div className="text-center py-20">
            <p className="text-white/40 text-lg">No rooms found for this filter.</p>
          </div>
        )}
      </div>
    </div>
  );
}
