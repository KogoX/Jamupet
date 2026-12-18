import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import ServiceSelector from "../components/ServiceSelector";
import ServiceBookingForm from "../components/ServiceBookingForm";
import SEO from "../components/SEO";
import { supabase } from "../lib/supabase";

export default function BookingPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const [selectedService, setSelectedService] = useState(() => {
    const fromUrl = new URLSearchParams(location.search).get("service");
    const stored = sessionStorage.getItem("booking-selected-service");
    return fromUrl || stored || location.state?.serviceType || null;
  });
  const [restoringBooking, setRestoringBooking] = useState(true);

  useEffect(() => {
    const stored = sessionStorage.getItem("booking-selected-service");
    if (stored) {
      setRestoringBooking(false);
      return;
    }
    let cancelled = false;
    supabase.auth.getUser().then(async ({ data }) => {
      const userId = data?.user?.id;
      if (!userId || cancelled) return;
      const recentThreshold = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
      const { data: bookings } = await supabase
        .from("bookings")
        .select("id, service_category, payment_status, created_at")
        .eq("user_id", userId)
        .in("payment_status", ["pending", "unpaid", "reservation_pending", "final_pending"])
        .gte("created_at", recentThreshold)
        .order("created_at", { ascending: false })
        .limit(1);
      if (cancelled || !bookings?.length) return;
      const booking = bookings[0];
      const serviceMap = {
        "Airport Transfer": "airport-transfer",
        "Hotel Transfer": "hotel-transfer",
        "Intercity Ride": "intercity-ride",
        "Wedding Travel": "wedding-travel",
        "Expedition Tours": "safari-tour",
        "Full Day Nairobi": "full-day",
        "Excursion": "excursion",
      };
      const service = serviceMap[booking.service_category];
      if (service) {
        sessionStorage.setItem("booking-selected-service", service);
        const restoredDraft = JSON.stringify({
          bookingId: booking.id,
          activeBooking: { id: booking.id, paymentStatus: booking.payment_status },
          bookingStep: ["reservation_pending", "final_pending"].includes(booking.payment_status) ? 2 : 1,
        });
        sessionStorage.setItem(`booking-draft:${service}`, restoredDraft);
        sessionStorage.setItem(`booking-draft:${service}:${userId}`, restoredDraft);
        setSelectedService(service);
      }
    }).catch(() => {}).finally(() => {
      if (!cancelled) setRestoringBooking(false);
    });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    if (selectedService) {
      sessionStorage.setItem("booking-selected-service", selectedService);
      const params = new URLSearchParams(location.search);
      if (params.get("service") !== selectedService) {
        params.set("service", selectedService);
        navigate({ pathname: location.pathname, search: params.toString() }, { replace: true });
      }
    } else {
      sessionStorage.removeItem("booking-selected-service");
      const params = new URLSearchParams(location.search);
      if (params.has("service")) {
        params.delete("service");
        navigate({ pathname: location.pathname, search: params.toString() }, { replace: true });
      }
    }
  }, [selectedService, location.pathname, location.search, navigate]);

  const handleServiceSelect = (serviceId) => {
    setSelectedService(serviceId);
  };

  const handleBackToSelector = () => {
    for (const key of Object.keys(sessionStorage)) {
      if (key.startsWith(`booking-draft:${selectedService}:`)) sessionStorage.removeItem(key);
    }
    sessionStorage.removeItem(`booking-draft:${selectedService}`);
    setSelectedService(null);
  };

  return (
    <div className="bg-[#FDFCFB] min-h-screen relative font-sans selection:bg-[#C5A059] selection:text-white pb-32">
      <SEO 
        title="Book a Nairobi Airport Transfer"
        description="Book a JKIA airport transfer, Nairobi hotel pickup, chauffeur-driven car hire, or private intercity ride across Kenya with Jamupet Transit."
        canonical="https://www.jamupettransit.com/booking"
      />
      
      {/* GLOBAL BACK BUTTON */}
      {restoringBooking && !selectedService ? (
        <div className="min-h-[50vh]" />
      ) : selectedService ? (
        <ServiceBookingForm 
          serviceType={selectedService} 
          onBack={handleBackToSelector}
        />
      ) : (
        <ServiceSelector onSelectService={handleServiceSelect} headingTag="h1" />
      )}
    </div>
  );
}
