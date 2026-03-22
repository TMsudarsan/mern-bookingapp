import { useState, useEffect } from 'react';
import { useParams, useSearchParams, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '@clerk/clerk-react';
import { Calendar, Users, MessageSquare, ArrowLeft, Phone } from 'lucide-react';
import toast from 'react-hot-toast';
import { roomAPI, bookingAPI } from '../services/api';

const ROOM_LIMITS = { Single: 2, Double: 4, Family: 6 };

export default function BookingPage() {
  const { type } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { getToken } = useAuth();

  const [room, setRoom] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const today = new Date().toISOString().split('T')[0];
  const [form, setForm] = useState({
    checkIn: searchParams.get('checkIn') || '',
    checkOut: searchParams.get('checkOut') || '',
    guests: 1,
    contactNumber: '',
    specialRequests: '',
  });

  const [priceDetails, setPriceDetails] = useState(null);
   const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  useEffect(() => {
    const fetchRoom = async () => {
      try {
        const { data } = await roomAPI.getByType(type);
        setRoom(data.data);
      } catch {
        toast.error('Room not found');
        navigate('/rooms');
      } finally {
        setLoading(false);
      }
    };
    fetchRoom();
  }, [type, navigate]);

  useEffect(() => {
    if (form.checkIn && form.checkOut && room) {
      const checkInDate = new Date(form.checkIn);
      const checkOutDate = new Date(form.checkOut);
      if (checkOutDate > checkInDate) {
        const nights = Math.ceil((checkOutDate - checkInDate) / (1000 * 60 * 60 * 24));
        setPriceDetails({ nights, pricePerNight: room.pricePerNight, totalPrice: room.pricePerNight * nights });
      }
    }
  }, [form.checkIn, form.checkOut, room]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const token = await getToken();
      await bookingAPI.create(token, {
        roomType: type,
        checkIn: form.checkIn,
        checkOut: form.checkOut,
        guests: parseInt(form.guests),
        contactNumber: form.contactNumber,
        specialRequests: form.specialRequests,
      });
      toast.success('Booking confirmed! 🎉');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Booking failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return (
    <div className="min-h-screen pt-32 flex items-center justify-center">
      <div className="w-10 h-10 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="min-h-screen pt-24 pb-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <button onClick={() => navigate(-1)} className="inline-flex items-center gap-2 text-white/50 hover:text-white mb-6 transition-colors text-sm">
          <ArrowLeft className="w-4 h-4" /> Back
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          {/* Booking Form */}
          <div className="lg:col-span-3">
            <h1 className="section-title mb-2">Complete Your Booking</h1>
            <p className="text-white/40 text-sm mb-8">{type} Room — Fill out the details below</p>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">
                    <Calendar className="inline w-3.5 h-3.5 mr-1" />Check-in Date
                  </label>
                  <input
                    type="date"
                    min={today}
                    required
                    value={form.checkIn}
                    onChange={(e) => setForm({ ...form, checkIn: e.target.value })}
                    className="input"
                  />
                </div>
                <div>
                  <label className="label">
                    <Calendar className="inline w-3.5 h-3.5 mr-1" />Check-out Date
                  </label>
                  <input
                    type="date"
                    min={form.checkIn || today}
                    required
                    value={form.checkOut}
                    onChange={(e) => setForm({ ...form, checkOut: e.target.value })}
                    className="input"
                  />
                </div>
              </div>

              <div>
                <label className="label">
                  <Phone className="inline w-3.5 h-3.5 mr-1" />Contact Number
                </label>
                <input
                  type="tel"
                  required
                  placeholder="+91 98765 43210"
                  value={form.contactNumber}
                  onChange={(e) => setForm({ ...form, contactNumber: e.target.value })}
                  className="input"
                />
              </div>

              <div>
                <label className="label">
                  <Users className="inline w-3.5 h-3.5 mr-1" />Number of Guests
                </label>
                <select
                  value={form.guests}
                  onChange={(e) => setForm({ ...form, guests: e.target.value })}
                  className="input appearance-none"
                  required
                >
                  {Array.from({ length: ROOM_LIMITS[type] || 2 }, (_, i) => i + 1).map((n) => (
                    <option key={n} value={n} className="bg-dark-800">{n} {n === 1 ? 'Guest' : 'Guests'}</option>
                  ))}
                </select>
                <p className="text-white/30 text-xs mt-1">Max {ROOM_LIMITS[type]} guests for {type} room</p>
              </div>

              <div>
                <label className="label">
                  <MessageSquare className="inline w-3.5 h-3.5 mr-1" />Special Requests (Optional)
                </label>
                <textarea
                  value={form.specialRequests}
                  onChange={(e) => setForm({ ...form, specialRequests: e.target.value })}
                  rows={3}
                  placeholder="Any special requirements? (early check-in, dietary needs, etc.)"
                  className="input resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitting || !form.checkIn || !form.checkOut}
                className="btn-primary w-full text-base py-4 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {submitting ? (
                  <><div className="w-5 h-5 border-2 border-dark-900/50 border-t-dark-900 rounded-full animate-spin" /> Processing...</>
                ) : (
                  'Confirm Booking'
                )}
              </button>
            </form>
          </div>

          {/* Price Summary */}
          <div className="lg:col-span-2">
            <div className="card p-6 sticky top-28">
              {room?.images?.[0] && (
                <img src={room.images[0]} alt={type} className="w-full h-36 object-cover rounded-xl mb-4" />
              )}
              <h3 className="font-display font-semibold text-white text-lg mb-1">{type} Room</h3>
              <p className="text-white/40 text-xs mb-5">LuxeStay Hotel</p>

              <div className="space-y-3 text-sm">
                <div className="flex justify-between text-white/60">
                  <span>Room Type</span>
                  <span className="text-white">{type}</span>
                </div>
                <div className="flex justify-between text-white/60">
                  <span>Price per night</span>
                  <span className="text-white">₹{room?.pricePerNight?.toLocaleString('en-IN')}</span>
                </div>
                {priceDetails && (
                  <>
                    <div className="flex justify-between text-white/60">
                      <span>Nights</span>
                      <span className="text-white">{priceDetails.nights}</span>
                    </div>
                    <div className="border-t border-white/10 pt-3 flex justify-between">
                      <span className="font-semibold text-white">Total</span>
                      <span className="text-primary-400 font-bold text-lg">
                        ₹{priceDetails.totalPrice.toLocaleString('en-IN')}
                      </span>
                    </div>
                  </>
                )}
              </div>

              {!priceDetails && (
                <p className="text-white/30 text-xs text-center mt-4">Select dates to see total price</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
