import { useState, useEffect } from 'react';
import { useAuth, useUser } from '@clerk/clerk-react';
import { Calendar, MapPin, Users, Clock, Star } from 'lucide-react';
import toast from 'react-hot-toast';
import { bookingAPI, reviewAPI } from '../services/api';
import StarRating from '../components/StarRating';
import LoadingSkeleton from '../components/LoadingSkeleton';

const statusConfig = {
  pending: { cls: 'badge-status-pending', label: 'Pending' },
  confirmed: { cls: 'badge-status-confirmed', label: 'Confirmed' },
  cancelled: { cls: 'badge-status-cancelled', label: 'Cancelled' },
};

export default function UserDashboard() {
  const { getToken } = useAuth();
  const { user } = useUser();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reviewForm, setReviewForm] = useState({ bookingId: null, rating: 5, comment: '' });
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        const token = await getToken();
        const { data } = await bookingAPI.getUserBookings(token);
        setBookings(data.data || []);
      } catch {
        toast.error('Failed to load bookings');
      } finally {
        setLoading(false);
      }
    };
    fetchBookings();
  }, [getToken]);

  const handleReview = async (e) => {
    e.preventDefault();
    if (!reviewForm.comment.trim()) return toast.error('Please enter a comment');
    setSubmittingReview(true);
    try {
      const token = await getToken();
      const booking = bookings.find((b) => b._id === reviewForm.bookingId);
      await reviewAPI.create(token, {
        bookingId: reviewForm.bookingId,
        roomType: booking.roomType,
        rating: reviewForm.rating,
        comment: reviewForm.comment,
      });
      toast.success('Review submitted! Thank you.');
      setReviewForm({ bookingId: null, rating: 5, comment: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit review');
    } finally {
      setSubmittingReview(false);
    }
  };

  const stats = {
    total: bookings.length,
    confirmed: bookings.filter((b) => b.status === 'confirmed').length,
    pending: bookings.filter((b) => b.status === 'pending').length,
    totalSpent: bookings.filter((b) => b.status !== 'cancelled').reduce((s, b) => s + b.totalPrice, 0),
  };

  if (loading) return <LoadingSkeleton type="full" />;

  return (
    <div className="min-h-screen pt-24 pb-16">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <img src={user?.imageUrl} alt={user?.fullName} className="w-14 h-14 rounded-full ring-2 ring-primary-500/50" />
          <div>
            <h1 className="text-2xl font-display font-semibold text-white">
              Welcome back, {user?.firstName || 'Guest'} 👋
            </h1>
            <p className="text-white/40 text-sm">{user?.emailAddresses[0]?.emailAddress}</p>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
          {[
            { label: 'Total Bookings', value: stats.total, icon: Calendar, color: 'text-primary-400' },
            { label: 'Confirmed', value: stats.confirmed, icon: Clock, color: 'text-green-400' },
            { label: 'Pending', value: stats.pending, icon: Clock, color: 'text-yellow-400' },
            { label: 'Total Spent', value: `₹${stats.totalSpent.toLocaleString('en-IN')}`, icon: Star, color: 'text-purple-400' },
          ].map(({ label, value, icon: Icon, color }) => (
            <div key={label} className="card p-5">
              <Icon className={`w-5 h-5 ${color} mb-2`} />
              <p className="text-2xl font-bold text-white">{value}</p>
              <p className="text-white/40 text-xs mt-0.5">{label}</p>
            </div>
          ))}
        </div>

        {/* Bookings */}
        <h2 className="text-xl font-display font-semibold text-white mb-4">My Bookings</h2>
        {bookings.length === 0 ? (
          <div className="card p-12 text-center">
            <Calendar className="w-10 h-10 text-white/20 mx-auto mb-3" />
            <p className="text-white/40">No bookings yet.</p>
            <a href="/rooms" className="btn-primary inline-flex mt-4 text-sm py-2 px-5">Browse Rooms</a>
          </div>
        ) : (
          <div className="space-y-4">
            {bookings.map((booking) => {
              const status = statusConfig[booking.status] || statusConfig.pending;
              const nights = Math.ceil((new Date(booking.checkOut) - new Date(booking.checkIn)) / 86400000);
              return (
                <div key={booking._id} className="card p-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-start gap-4">
                      <div className="w-10 h-10 rounded-xl bg-primary-500/10 flex items-center justify-center flex-shrink-0">
                        <MapPin className="w-5 h-5 text-primary-400" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2 mb-0.5">
                          <h3 className="text-white font-semibold">{booking.roomType} Room</h3>
                          <span className={`text-xs px-2.5 py-0.5 rounded-full border font-medium ${status.cls}`}>
                            {status.label}
                          </span>
                        </div>
                        <p className="text-white/40 text-xs flex items-center gap-3">
                          <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />
                            {new Date(booking.checkIn).toLocaleDateString()} → {new Date(booking.checkOut).toLocaleDateString()}
                          </span>
                          <span className="flex items-center gap-1"><Users className="w-3 h-3" />{booking.guests} guests</span>
                          <span>{nights} night{nights > 1 ? 's' : ''}</span>
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <p className="text-primary-400 font-bold text-lg">₹{booking.totalPrice.toLocaleString('en-IN')}</p>
                      {booking.status === 'confirmed' && (
                        <button
                          onClick={() => setReviewForm({ bookingId: booking._id, rating: 5, comment: '' })}
                          className="btn-outline text-xs py-1.5 px-3 flex items-center gap-1"
                        >
                          <Star className="w-3 h-3" /> Review
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Review Modal */}
        {reviewForm.bookingId && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="card w-full max-w-md p-6 animate-slide-up">
              <h3 className="text-white font-display font-semibold text-xl mb-4">Leave a Review</h3>
              <form onSubmit={handleReview} className="space-y-4">
                <div>
                  <label className="label">Your Rating</label>
                  <StarRating
                    rating={reviewForm.rating}
                    onRate={(r) => setReviewForm({ ...reviewForm, rating: r })}
                    size="lg"
                  />
                </div>
                <div>
                  <label className="label">Your Comment</label>
                  <textarea
                    value={reviewForm.comment}
                    onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                    rows={4}
                    placeholder="Share your experience..."
                    className="input resize-none"
                    maxLength={500}
                    required
                  />
                </div>
                <div className="flex gap-3">
                  <button type="button" onClick={() => setReviewForm({ bookingId: null, rating: 5, comment: '' })} className="btn-outline flex-1 text-sm">
                    Cancel
                  </button>
                  <button type="submit" disabled={submittingReview} className="btn-primary flex-1 text-sm disabled:opacity-50">
                    {submittingReview ? 'Submitting...' : 'Submit Review'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
