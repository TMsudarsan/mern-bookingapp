import { useState, useEffect } from 'react';
import { useAuth } from '@clerk/clerk-react';
import {
  BarChart2, Users, Calendar, TrendingUp, ChevronDown,
  Check, X, RefreshCw, DollarSign, BedDouble, Clock, Phone
} from 'lucide-react';
import toast from 'react-hot-toast';
import { adminAPI, bookingAPI } from '../services/api';
import LoadingSkeleton from '../components/LoadingSkeleton';

const statusConfig = {
  pending: { cls: 'badge-status-pending', label: 'Pending' },
  confirmed: { cls: 'badge-status-confirmed', label: 'Confirmed' },
  cancelled: { cls: 'badge-status-cancelled', label: 'Cancelled' },
};

export default function AdminDashboard() {
  const { getToken } = useAuth();
  const [analytics, setAnalytics] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [activeTab, setActiveTab] = useState('overview');
  const [pricingForm, setPricingForm] = useState({ Single: 1999, Double: 3499, Family: 5999 });
  const [updatingPrice, setUpdatingPrice] = useState(null);

  const fetchData = async () => {
    try {
      const token = await getToken();
      const [analyticsRes, bookingsRes] = await Promise.all([
        adminAPI.getAnalytics(token),
        bookingAPI.getAllBookings(token, statusFilter ? { status: statusFilter } : {}),
      ]);
      setAnalytics(analyticsRes.data.data);
      setBookings(bookingsRes.data.data || []);
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to load admin data';
      if (msg.includes('Admin')) {
        toast.error('Admin access required. Set your role to admin in MongoDB.');
      } else {
        toast.error(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, [statusFilter]);

  const updateStatus = async (id, status) => {
    try {
      const token = await getToken();
      await bookingAPI.updateStatus(token, id, { status });
      toast.success(`Booking ${status}`);
      fetchData();
    } catch {
      toast.error('Failed to update booking status');
    }
  };

  const updatePrice = async (roomType) => {
    setUpdatingPrice(roomType);
    try {
      const token = await getToken();
      await adminAPI.updateRoomPrice(token, roomType, { pricePerNight: Number(pricingForm[roomType]) });
      toast.success(`${roomType} room price updated to ₹${pricingForm[roomType]}`);
    } catch {
      toast.error('Failed to update price');
    } finally {
      setUpdatingPrice(null);
    }
  };

  if (loading) return <LoadingSkeleton type="full" />;

  const statCards = [
    { label: 'Total Bookings', value: analytics?.totalBookings || 0, Icon: Calendar, color: 'text-blue-400', bg: 'bg-blue-400/10 border-blue-400/20' },
    { label: 'Confirmed', value: analytics?.confirmedBookings || 0, Icon: Check, color: 'text-green-400', bg: 'bg-green-400/10 border-green-400/20' },
    { label: 'Total Revenue', value: `₹${(analytics?.totalRevenue || 0).toLocaleString('en-IN')}`, Icon: TrendingUp, color: 'text-primary-400', bg: 'bg-primary-400/10 border-primary-400/20' },
    { label: 'Total Users', value: analytics?.totalUsers || 0, Icon: Users, color: 'text-purple-400', bg: 'bg-purple-400/10 border-purple-400/20' },
  ];

  return (
    <div className="min-h-screen pt-24 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="section-title">Admin Dashboard</h1>
          <p className="text-white/40 text-sm mt-1">Hotel management overview</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {statCards.map(({ label, value, Icon, color, bg }) => (
            <div key={label} className="card p-5">
              <div className={`w-10 h-10 rounded-xl border flex items-center justify-center mb-3 ${bg}`}>
                <Icon className={`w-5 h-5 ${color}`} />
              </div>
              <p className="text-2xl font-bold text-white">{value}</p>
              <p className="text-white/40 text-xs mt-0.5">{label}</p>
            </div>
          ))}
        </div>

        {/* Monthly Revenue Breakdown */}
        {analytics?.monthlyRevenue?.length > 0 && (
          <div className="card p-6 mb-6">
            <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-primary-400" /> Monthly Bookings & Revenue
            </h3>
            <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
              {analytics.monthlyRevenue.map((stat) => {
                const monthName = new Date(stat._id.year, stat._id.month - 1).toLocaleString('default', { month: 'short', year: 'numeric' });
                return (
                  <div key={`${stat._id.year}-${stat._id.month}`} className="text-center p-4 bg-white/5 rounded-xl border border-white/5 relative overflow-hidden group">
                    <div className="absolute inset-0 bg-primary-500/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                    <p className="text-white font-medium text-sm">{monthName}</p>
                    <p className="text-primary-400 text-lg font-bold mt-1">₹{(stat.revenue || 0).toLocaleString('en-IN')}</p>
                    <p className="text-white/40 text-xs mt-1">{stat.bookings} bookings</p>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Room Type Breakdown */}
        {analytics?.roomTypeStats?.length > 0 && (
          <div className="card p-6 mb-6">
            <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
              <BedDouble className="w-4 h-4 text-primary-400" /> Room Type Revenue
            </h3>
            <div className="grid grid-cols-3 gap-4">
              {analytics.roomTypeStats.map((stat) => (
                <div key={stat._id} className="text-center p-4 bg-white/5 rounded-xl">
                  <p className="text-white font-semibold">{stat._id}</p>
                  <p className="text-primary-400 text-lg font-bold mt-1">₹{(stat.revenue || 0).toLocaleString('en-IN')}</p>
                  <p className="text-white/40 text-xs">{stat.count} bookings</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          {['Bookings Management', 'Room Pricing'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab === 'Room Pricing' ? 'pricing' : 'bookings')}
              className={`px-5 py-2 rounded-xl text-sm font-medium transition-all ${
                activeTab === (tab === 'Room Pricing' ? 'pricing' : 'bookings')
                  ? 'bg-primary-500 text-dark-900'
                  : 'bg-white/5 text-white/60 hover:bg-white/10'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {activeTab === 'bookings' && (
          <>
            {/* Filter */}
            <div className="flex gap-2 mb-4">
              {['', 'pending', 'confirmed', 'cancelled'].map((s) => (
                <button
                  key={s}
                  onClick={() => setStatusFilter(s)}
                  className={`px-4 py-1.5 rounded-xl text-xs font-medium transition-all ${
                    statusFilter === s ? 'bg-primary-500 text-dark-900' : 'bg-white/5 text-white/60 hover:bg-white/10'
                  }`}
                >
                  {s ? s.charAt(0).toUpperCase() + s.slice(1) : 'All'}
                </button>
              ))}
            </div>

            <div className="space-y-3">
              {bookings.length === 0 ? (
                <div className="card p-12 text-center text-white/40">No bookings found</div>
              ) : (
                bookings.map((booking) => {
                  const status = statusConfig[booking.status] || statusConfig.pending;
                  const nights = Math.ceil((new Date(booking.checkOut) - new Date(booking.checkIn)) / 86400000);
                  return (
                    <div key={booking._id} className="card p-4">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-start gap-3">
                          <div className="w-9 h-9 rounded-lg bg-primary-500/10 flex items-center justify-center flex-shrink-0">
                            <Calendar className="w-4 h-4 text-primary-400" />
                          </div>
                          <div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-white font-medium text-sm">{booking.user?.name || 'Guest'}</span>
                              <span className="text-white/30 text-xs">·</span>
                              <span className="text-white/60 text-xs">{booking.user?.email}</span>
                              <span className={`text-xs px-2 py-0.5 rounded-full border ${status.cls}`}>{status.label}</span>
                            </div>
                            <p className="text-white/40 text-xs mt-0.5">
                              {booking.roomType} Room · {new Date(booking.checkIn).toLocaleDateString()} → {new Date(booking.checkOut).toLocaleDateString()} · {nights} night{nights > 1 ? 's' : ''} · {booking.guests} guests
                            </p>
                            {booking.contactNumber && (
                              <a href={`tel:${booking.contactNumber}`} className="text-white/50 hover:text-white transition-colors text-xs mt-1 flex items-center gap-1 w-fit">
                                <Phone className="w-3 h-3" /> {booking.contactNumber}
                              </a>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-primary-400 font-bold text-sm">₹{booking.totalPrice.toLocaleString('en-IN')}</span>
                          {booking.status === 'pending' && (
                            <>
                              <button onClick={() => updateStatus(booking._id, 'confirmed')}
                                className="w-8 h-8 rounded-lg bg-green-500/10 text-green-400 border border-green-500/20 flex items-center justify-center hover:bg-green-500/20 transition-all">
                                <Check className="w-4 h-4" />
                              </button>
                              <button onClick={() => updateStatus(booking._id, 'cancelled')}
                                className="w-8 h-8 rounded-lg bg-red-500/10 text-red-400 border border-red-500/20 flex items-center justify-center hover:bg-red-500/20 transition-all">
                                <X className="w-4 h-4" />
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </>
        )}

        {activeTab === 'pricing' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {Object.entries(pricingForm).map(([roomType, price]) => (
              <div key={roomType} className="card p-6">
                <h3 className="text-white font-semibold mb-1">{roomType} Room</h3>
                <p className="text-white/40 text-xs mb-4">Update price per night</p>
                <div className="relative mb-3">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40 text-sm">₹</span>
                  <input
                    type="number"
                    value={price}
                    min={100}
                    onChange={(e) => setPricingForm({ ...pricingForm, [roomType]: e.target.value })}
                    className="input pl-7"
                  />
                </div>
                <button
                  onClick={() => updatePrice(roomType)}
                  disabled={updatingPrice === roomType}
                  className="btn-primary w-full text-sm py-2.5 disabled:opacity-50"
                >
                  {updatingPrice === roomType ? 'Updating...' : 'Update Price'}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
