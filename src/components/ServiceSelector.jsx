import { useState } from "react";
import { Plane, Hotel, MapPin, Heart, Camera, Clock, ShoppingBag, ChevronRight, LoaderCircle } from "lucide-react";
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
  }
];

export default function ServiceSelector({ onSelectService, headingTag = "h2" }) {
  const [loadingServiceId, setLoadingServiceId] = useState(null);
  const Heading = headingTag;

  const handleSelectService = (serviceId) => {
    if (loadingServiceId) return;
    setLoadingServiceId(serviceId);
    onSelectService(serviceId);
  };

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

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 xl:grid-cols-4">
          {SERVICES.map((service) => {
            const IconComponent = service.icon;
            return (
              <button
                key={service.id}
                type="button"
                onClick={() => handleSelectService(service.id)}
                disabled={Boolean(loadingServiceId)}
                aria-busy={loadingServiceId === service.id}
                className="booking-portal-enter group flex min-h-[168px] w-full flex-col items-start rounded-2xl border border-[#E5E0D6] bg-white p-4 text-left shadow-[0_6px_20px_rgba(15,23,42,0.04)] transition-all duration-300 hover:-translate-y-1 hover:border-[#C5A059]/50 hover:shadow-[0_14px_32px_rgba(30,25,15,0.1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A059] disabled:cursor-wait disabled:opacity-70 sm:min-h-[176px] sm:p-5"
              >
                <span className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-[#C5A059] text-white shadow-[0_6px_12px_rgba(197,160,89,0.2)] transition-all group-hover:bg-[#1A1A1A]">
                  <IconComponent size={19} strokeWidth={1.7} />
                </span>
                <span className="flex flex-1 flex-col">
                  <span className="mb-1 block text-[15px] font-bold text-gray-900">{service.name}</span>
                  <span className="mb-3 block text-xs leading-relaxed text-gray-500 sm:text-[13px]">{service.description}</span>
                </span>
                <span className="inline-flex min-w-[82px] items-center justify-center gap-1.5 rounded-lg border border-gray-200 bg-gray-50 px-3 py-1.5 text-[10px] font-semibold tracking-wider text-gray-700 transition-all group-hover:border-[#1A1A1A] group-hover:bg-[#1A1A1A] group-hover:text-white">
                  {loadingServiceId === service.id ? (
                    <><LoaderCircle size={14} className="animate-spin" /> Loading</>
                  ) : loadingServiceId ? (
                    <span className="h-3 w-12 animate-pulse rounded bg-gray-200" aria-label="Loading" />
                  ) : (
                    <>SELECT <ChevronRight size={14} className="transition-transform group-hover:translate-x-0.5" /></>
                  )}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
