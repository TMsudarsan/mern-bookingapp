import { Link } from 'react-router-dom';
import { Wifi, Wind, Tv, Coffee, Star, Users, ArrowRight } from 'lucide-react';

const amenityIcons = {
  'WiFi': Wifi,
  'AC': Wind,
  'TV': Tv,
  'Smart TV': Tv,
  'Room Service': Coffee,
};

const typeColors = {
  Single: 'text-blue-400 bg-blue-400/10 border-blue-400/20',
  Double: 'text-primary-400 bg-primary-400/10 border-primary-400/20',
  Family: 'text-purple-400 bg-purple-400/10 border-purple-400/20',
};

export default function RoomCard({ room, showAvailability = false }) {
  const { type, pricePerNight, amenities = [], images = [], maxGuests, available, totalRooms } = room;

  return (
    <div className="card group cursor-pointer animate-fade-in">
      {/* Image */}
      <div className="relative overflow-hidden h-52">
        <img
          src={images[0] || `https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=600&auto=format&fit=crop`}
          alt={`${type} Room`}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-dark-900/80 via-transparent" />
        <div className="absolute top-3 left-3">
          <span className={`text-xs font-semibold px-3 py-1 rounded-full border ${typeColors[type]}`}>
            {type} Room
          </span>
        </div>
        {showAvailability && (
          <div className="absolute top-3 right-3">
            <span className={`text-xs font-semibold px-3 py-1 rounded-full border ${
              available > 0 ? 'text-green-400  bg-green-400/10 border-green-400/20' : 'text-red-400 bg-red-400/10 border-red-400/20'
            }`}>
              {available > 0 ? `${available} Available` : 'Sold Out'}
            </span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-5">
        <div className="flex items-start justify-between mb-2">
          <div>
            <h3 className="text-white font-semibold font-display text-lg">{type} Room</h3>
            <div className="flex items-center gap-1 text-white/40 text-sm mt-0.5">
              <Users className="w-3.5 h-3.5" />
              <span>Up to {maxGuests} guests</span>
            </div>
          </div>
          <div className="text-right">
            <p className="text-primary-400 font-bold text-xl">₹{pricePerNight?.toLocaleString('en-IN')}</p>
            <p className="text-white/30 text-xs">per night</p>
          </div>
        </div>

        {/* Amenities */}
        <div className="flex gap-2 flex-wrap mb-4">
          {amenities.slice(0, 4).map((amenity) => {
            const Icon = amenityIcons[amenity];
            return (
              <span key={amenity} className="flex items-center gap-1 text-xs text-white/50 bg-white/5 rounded-lg px-2 py-1">
                {Icon && <Icon className="w-3 h-3" />}
                {amenity}
              </span>
            );
          })}
          {amenities.length > 4 && (
            <span className="text-xs text-white/30 bg-white/5 rounded-lg px-2 py-1">+{amenities.length - 4} more</span>
          )}
        </div>

        {/* CTA */}
        <Link
          to={`/rooms/${type}`}
          className="group/btn flex items-center justify-center gap-2 w-full btn-primary text-sm"
        >
          View Details
          <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
        </Link>
      </div>
    </div>
  );
}
