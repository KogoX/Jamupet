import { Plane, Hotel, MapPin, Heart, Camera, Clock, ShoppingBag, ChevronRight, CarFront } from "lucide-react";
import { formatKesFromCents } from "../lib/paystack";

const SERVICES = [
  {
    id: "airport-transfer",
    name: "Airport Transfers",
    description: <>Punctual, stress-free arrivals at JKIA & Wilson. Flat Rate: {formatKesFromCents(500000, { inline: true, usdClassName: 'font-semibold text-gray-800' })}.</>,
    icon: Plane
  },
  {
    id: "hotel-transfer",
    name: "Hotel Transfers",
    description: <>Seamless transit direct to your Nairobi accommodation. Flat Rate: {formatKesFromCents(500000, { inline: true, usdClassName: 'font-semibold text-gray-800' })}.</>,
    icon: Hotel
  },
  {
    id: "full-day",
    name: "Full Day Nairobi",
    description: <>8 hours of chauffeur-driven SUV service in Nairobi (up to 100km). Flat Rate: {formatKesFromCents(1200000, { inline: true, usdClassName: 'font-semibold text-gray-800' })}.</>,
    icon: Clock
  },
  {
    id: "excursion",
    name: "Excursion",
    description: <>Errands, meetings, lunch, dinner, or shopping (max 3 hours). Flat Rate: {formatKesFromCents(500000, { inline: true, usdClassName: 'font-semibold text-gray-800' })}.</>,
    icon: ShoppingBag
  },
  {
    id: "intercity-ride",
    name: "Intercity Rides",
    description: "Safe, luxurious long-distance travel across Kenya. Custom quote.",
    icon: MapPin
  },
  {
    id: "wedding-travel",
    name: "Wedding Travel",
    description: "Elegant transport for your special day. Custom quote.",
    icon: Heart
  },
  {
    id: "safari-tour",
    name: "Expedition Tours",
    description: "Custom expeditions for locals and travelers. Custom quote.",
    icon: Camera
  },
  {
    id: "chauffeur",
    name: "Private Chauffeur",
    description: "A private driver and premium vehicle, arranged around your plans.",
    icon: CarFront
  }
];

export default function ServiceSelector({ onSelectService, headingTag = "h2" }) {
  const Heading = headingTag;

  return (
    <section className="bg-[#F7F5F0] py-14 sm:py-20 md:py-24">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 md:px-10">
        <div className="booking-portal-enter mb-6 sm:mb-8">
          <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.24em] text-[#9A783A]">Find your ride</p>
          <Heading className="mb-2 text-2xl font-semibold leading-tight text-gray-900 sm:text-4xl">
            What would you like to book?
          </Heading>
          <p className="max-w-2xl text-sm text-gray-600 sm:text-base">
            Choose a service to start planning your journey across Kenya.
          </p>
        </div>

        <div className="overflow-hidden rounded-2xl border border-[#E5E0D6] bg-white shadow-[0_12px_36px_rgba(30,25,15,0.06)]">
          {SERVICES.map((service) => {
            const IconComponent = service.icon;
            return (
              <button
                key={service.id}
                type="button"
                onClick={() => onSelectService(service.id)}
                className="booking-portal-enter group flex w-full items-center gap-4 border-b border-[#EAE7E0] px-4 py-4 text-left transition-colors last:border-b-0 hover:bg-[#FBF9F4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#C5A059] sm:gap-5 sm:px-6 sm:py-[18px]"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F7F2E7] text-[#A47E36] transition-colors group-hover:bg-[#C5A059] group-hover:text-white">
                  <IconComponent size={19} strokeWidth={1.7} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="mb-0.5 block text-[15px] font-semibold text-gray-900 sm:text-base">{service.name}</span>
                  <span className="block text-xs leading-relaxed text-gray-500 sm:text-sm">{service.description}</span>
                </span>
                <ChevronRight size={19} className="shrink-0 text-gray-400 transition-all group-hover:translate-x-0.5 group-hover:text-[#A47E36]" />
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
