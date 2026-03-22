import { useState, useEffect } from 'react';
import { useParams, Link, useLocation } from 'react-router-dom';
import { useAuth, useUser } from '@clerk/clerk-react';
import { ArrowLeft, Users, Star, Calendar, ChevronLeft, ChevronRight, Send } from 'lucide-react';
import toast from 'react-hot-toast';
import { roomAPI, reviewAPI, bookingAPI } from '../services/api';
import StarRating from '../components/StarRating';
import LoadingSkeleton from '../components/LoadingSkeleton';

export default function RoomDetailPage() {
  const { type } = useParams();
  const { getToken } = useAuth();
  const { isSignedIn } = useUser();

  const [room, setRoom] = useState(null);
  const [reviews, setReviews] = useState({ reviews: [], averageRating: 0, totalReviews: 0 });
  const [loading, setLoading] = useState(true);
  const [imgIdx, setImgIdx] = useState(0);
  const [availability, setAvailability] = useState(null);
  const [checkForm, setCheckForm] = useState({ checkIn: '', checkOut: '' });
  const [checking, setChecking] = useState(false);

  const today = new Date().toISOString().split('T')[0];

   const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [roomRes, reviewRes] = await Promise.all([
          roomAPI.getByType(type),
          reviewAPI.getByRoomType(type),
        ]);
        setRoom(roomRes.data.data);
        setReviews(reviewRes.data.data);
      } catch (err) {
        toast.error('Failed to load room details');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [type]);

  const checkAvailability = async (e) => {
    e.preventDefault();
    setChecking(true);
    try {
      const { data } = await bookingAPI.checkAvailability({
        roomType: type,
        checkIn: checkForm.checkIn,
        checkOut: checkForm.checkOut,
      });
      setAvailability(data.data);
    } catch (err) {
      toast.error('Error checking availability');
    } finally {
      setChecking(false);
    }
  };

  if (loading) return <LoadingSkeleton type="full" />;
  if (!room) return <div className="min-h-screen pt-24 text-center text-white/40 pt-32">Room not found</div>;

  const images = room.images?.length ? room.images : ['https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800&auto=format&fit=crop'];

  return (
    <div className="min-h-screen pt-24 pb-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Back */}
        <Link to="/rooms" className="inline-flex items-center gap-2 text-white/50 hover:text-white mb-6 transition-colors text-sm">
          <ArrowLeft className="w-4 h-4" /> Back to Rooms
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          {/* Image Gallery */}
          <div>
            <div className="relative rounded-2xl overflow-hidden h-80 md:h-96">
              <img src={images[imgIdx]} alt={`${type} Room`} className="w-full h-full object-cover" />
              {images.length > 1 && (
                <>
                  <button onClick={() => setImgIdx((i) => (i - 1 + images.length) % images.length)}
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 glass rounded-full flex items-center justify-center hover:bg-white/20 transition-all">
                    <ChevronLeft className="w-5 h-5 text-white" />
                  </button>
                  <button onClick={() => setImgIdx((i) => (i + 1) % images.length)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 glass rounded-full flex items-center justify-center hover:bg-white/20 transition-all">
                    <ChevronRight className="w-5 h-5 text-white" />
                  </button>
                </>
              )}
              <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
                {images.map((_, i) => (
                  <button key={i} onClick={() => setImgIdx(i)}
                    className={`w-2 h-2 rounded-full transition-all ${i === imgIdx ? 'bg-primary-400 w-5' : 'bg-white/40'}`} />
                ))}
              </div>
            </div>

            {/* Thumbnails */}
            <div className="flex gap-2 mt-3">
              {images.map((img, i) => (
                <button key={i} onClick={() => setImgIdx(i)}
                  className={`w-16 h-12 rounded-lg overflow-hidden border-2 transition-all ${i === imgIdx ? 'border-primary-500' : 'border-transparent opacity-50 hover:opacity-80'}`}>
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </div>

          {/* Details */}
          <div>
            <span className="text-primary-400 text-xs font-semibold uppercase tracking-widest">{type} Room</span>
            <h1 className="text-3xl font-display font-bold text-white mt-1 mb-4">{type} Room Suite</h1>

            <div className="flex items-center gap-4 mb-4">
              <div className="flex items-center gap-1.5">
                <StarRating rating={reviews.averageRating} size="sm" />
                <span className="text-white/60 text-sm">{reviews.averageRating} ({reviews.totalReviews} reviews)</span>
              </div>
              <div className="flex items-center gap-1 text-white/50 text-sm">
                <Users className="w-4 h-4" />
                Up to {room.maxGuests} guests
              </div>
            </div>

            <p className="text-white/60 text-sm leading-relaxed mb-5">{room.description}</p>

            {/* Price */}
            <div className="flex items-baseline gap-2 mb-5">
              <span className="text-3xl font-bold text-primary-400">₹{room.pricePerNight?.toLocaleString('en-IN')}</span>
              <span className="text-white/40">/ night</span>
            </div>

            {/* Amenities */}
            <div className="mb-6">
              <h3 className="text-white font-semibold mb-3 text-sm uppercase tracking-widest">Amenities</h3>
              <div className="flex flex-wrap gap-2">
                {room.amenities?.map((a) => (
                  <span key={a} className="text-xs bg-white/5 border border-white/10 text-white/60 rounded-lg px-3 py-1.5">{a}</span>
                ))}
              </div>
            </div>

            {/* Availability Check */}
            <div className="glass rounded-xl p-4 mb-5">
              <h3 className="text-white font-semibold mb-3 text-sm">Check Availability</h3>
              <form onSubmit={checkAvailability} className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="label">Check-in</label>
                    <input type="date" min={today} required value={checkForm.checkIn}
                      onChange={(e) => setCheckForm({ ...checkForm, checkIn: e.target.value })}
                      className="input text-sm" />
                  </div>
                  <div>
                    <label className="label">Check-out</label>
                    <input type="date" min={checkForm.checkIn || today} required value={checkForm.checkOut}
                      onChange={(e) => setCheckForm({ ...checkForm, checkOut: e.target.value })}
                      className="input text-sm" />
                  </div>
                </div>
                <button type="submit" disabled={checking} className="btn-outline w-full text-sm py-2.5">
                  {checking ? 'Checking...' : 'Check Availability'}
                </button>
              </form>

              {availability && (
                <div className={`mt-3 p-3 rounded-lg text-sm font-medium ${
                  availability.isAvailable ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'
                }`}>
                  {availability.isAvailable
                    ? `✓ ${availability.available} room(s) available! ₹${availability.totalPrice?.toLocaleString('en-IN')} for ${availability.nights} night(s)`
                    : '✗ No rooms available for these dates.'}
                </div>
              )}
            </div>

            {/* Book Now */}
            {isSignedIn ? (
              <Link
                to={`/book/${type}${checkForm.checkIn ? `?checkIn=${checkForm.checkIn}&checkOut=${checkForm.checkOut}` : ''}`}
                className="btn-primary w-full flex items-center justify-center gap-2 text-base"
              >
                <Calendar className="w-5 h-5" />
                Book Now
              </Link>
            ) : (
              <p className="text-center text-white/40 text-sm py-3">Please sign in to make a booking.</p>
            )}
          </div>
        </div>

        {/* Reviews Section */}
        <div className="mt-16">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-display font-semibold text-white">Guest Reviews</h2>
              <div className="flex items-center gap-2 mt-1">
                <StarRating rating={reviews.averageRating} size="sm" />
                <span className="text-white/50 text-sm">{reviews.averageRating}/5 from {reviews.totalReviews} reviews</span>
              </div>
            </div>
          </div>

          {reviews.reviews.length === 0 ? (
            <p className="text-white/30 text-center py-10">No reviews yet. Be the first to review!</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {reviews.reviews.map((review) => (
                <div key={review._id} className="glass rounded-xl p-5">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <p className="text-white font-medium text-sm">{review.user?.name || 'Guest'}</p>
                      <p className="text-white/30 text-xs">{new Date(review.createdAt).toLocaleDateString()}</p>
                    </div>
                    <StarRating rating={review.rating} size="sm" />
                  </div>
                  <p className="text-white/60 text-sm leading-relaxed">{review.comment}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
