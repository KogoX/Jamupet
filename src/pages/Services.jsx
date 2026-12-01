import React, { useEffect } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import { CheckCircle2, Building, TrendingUp, ShieldCheck, ArrowRight, Star, Car, Users } from "lucide-react";
import { formatKesFromCents } from "../lib/paystack";
import BackButton from "../components/BackButton";
import SEO from "../components/SEO";
import ServiceFlipCards from "../components/Services/ServiceFlipCards";
import ClientReviews from "../components/Services/ClientReviews";

export default function Services() {
  const { hash } = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const allCards = document.querySelectorAll(".is-flipped");
    allCards.forEach((card) => card.classList.remove("is-flipped"));

    if (hash) {
      const targetId = hash.replace("#", "");
      const element = document.getElementById(targetId);

      if (element) {
        element.scrollIntoView({ behavior: "smooth", block: "center" });

        const flipInner = element.querySelector(".transition-all"); 
        if (flipInner) {
          setTimeout(() => {
            flipInner.classList.add("is-flipped");
          }, 600);
        }
      }
    }
  }, [hash]); 

  const handlePropertyListing = () => {
    const phoneNumber = "254722413102";
    const message = "Hello Jamupet Transit, I own a property/Airbnb and I am interested in partnering with you for guest transfers.";
    window.open(`https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`, "_blank");
  };

  const handleFleetPartnership = () => {
    const phoneNumber = "254722413102";
    const message = "Hello Jamupet Transit, I own a premium vehicle and I am interested in your Fleet Management partnership.";
    window.open(`https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`, "_blank");
  };

  return (
    <div className="bg-[#FDFCFB] min-h-screen text-gray-900 selection:bg-[#C5A059] selection:text-white">
      <SEO 
        title="Nairobi Airport Transfers"
        description="Book a JKIA airport transfer, Nairobi hotel pickup, or executive car hire with a driver for corporate travel, private day hire, and trips across Kenya."
        canonical="https://www.jamupettransit.com/services"
      />
      <BackButton />

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
        "@context": "https://schema.org",
        "@type": "FAQPage",
        "mainEntity": [
          {
            "@type": "Question",
            "name": "How much does it cost to rent an Executive Sedan in Nairobi?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "Our Executive Sedan rentals are highly flexible, starting from approximately KES 2,500 per hour. They are perfect for city meetings, quick errands, and comfortable airport drop-offs for up to 3 passengers."
            }
          },
          {
            "@type": "Question",
            "name": "Are there cheap rental transfer services available?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "Yes, our pricing is designed to let you save money with our rentals by offering flexible hourly, daily, and per-trip rates tailored to your exact needs in Kenya."
            }
          },
          {
            "@type": "Question",
            "name": "Can I get a daily rate for a Luxury SUV or Expedition Tour?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "Yes! We offer custom daily rates for our Luxury SUVs and specialized expedition cruisers. They are ideal for intercity rides, corporate teams, and traveler expeditions."
            }
          }
        ]
      })}} />

      {/* CINEMATIC HERO SECTION */}
      <section className="pt-40 pb-24 relative overflow-hidden flex items-center min-h-[50vh]">
        <div className="absolute inset-0 z-0">
          <img 
            src="/assets/nairobi-luxury-hotel-transfers.webp" 
            alt="Nairobi hotel transfer with a private chauffeur"
            className="w-full h-full object-cover opacity-30 grayscale scale-105"
            onError={(e) => { e.target.src = "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?q=80&w=1920"; }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#FDFCFB] via-[#FDFCFB]/60 to-transparent" />
          <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-[#C5A059]/10 rounded-full blur-[150px] pointer-events-none" />
        </div>

        <div className="max-w-7xl mx-auto px-6 relative z-10 w-full flex flex-col md:flex-row justify-between items-end gap-8">
          <div className="max-w-2xl">
            <span className="text-[#B35A38] font-bold tracking-[.3em] uppercase text-[10px] mb-4 block">
              Redefining Kenyan Hospitality
            </span>
            <h1 className="text-5xl md:text-7xl font-bold font-serif leading-[1.1] text-gray-900">
              Nairobi Airport <span className="text-[#C5A059] italic font-light">Transfers.</span>
            </h1>
          </div>
          <p className="text-gray-600 text-base md:text-lg font-light max-w-sm border-l-2 border-[#C5A059]/30 pl-6 mb-2">
            Book a JKIA airport transfer, private driver in Nairobi, or chauffeur-driven car hire for hotel, business, and Kenya travel.
          </p>
        </div>
      </section>

      {/* 1. CORE SERVICES (FLIP CARDS) */}
      <ServiceFlipCards />

      {/* 2. DYNAMIC PRICING TABLE */}
      <section className="py-32 px-6 relative" id="pricing">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[400px] bg-[#B35A38]/5 rounded-full blur-[150px] pointer-events-none" />
        
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="text-center max-w-3xl mx-auto mb-20">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">Designed for <span className="italic text-[#C5A059] font-light">Comfort & Style.</span></h2>
            <p className="text-gray-600 font-light leading-relaxed text-sm md:text-base">
              Why compromise on quality when you can have both? We make it easy to <strong className="text-gray-900 font-medium">save money with our rentals</strong> without sacrificing luxury. Whether you are looking for highly competitive, <strong className="text-gray-900 font-medium">cheap rental transfer services</strong> or premium chauffeur rates for a multi-day expedition, our pricing adapts to your specific needs.
            </p>
            <p className="text-[#B35A38] text-[10px] font-bold uppercase tracking-[0.2em] mt-8 bg-[#B35A38]/5 border border-[#B35A38]/10 inline-block px-6 py-3 rounded-full">
              Rates are flexible based on itinerary
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-center">
            {/* Transfers Card */}
            <div className="bg-white p-10 rounded-[2.5rem] border border-gray-100 relative group hover:-translate-y-2 hover:shadow-[0_20px_50px_rgba(0,0,0,0.05)] hover:border-[#C5A059]/30 transition-all duration-500 shadow-sm">
              <h3 className="text-2xl font-bold text-gray-900 mb-2">Transfers</h3>
              <p className="text-gray-500 text-sm mb-8 font-light">Punctual drop-offs & pick-ups for airport & hotels.</p>
              <div className="mb-10">
                <div className="text-4xl font-black text-gray-900">{formatKesFromCents(500000, { inline: true, usdClassName: 'text-4xl font-black text-gray-900', kesClassName: 'text-sm text-gray-400 font-normal' })}</div>
                <span className="text-gray-400 text-xs tracking-widest uppercase block mt-2">Flat Rate per Transfer</span>
              </div>
              <ul className="space-y-4 mb-10">
                {['Premium SUV Chauffeur', 'Complimentary waiting time', 'Professional meet & greet', 'Complimentary Bottled Water'].map((feature, i) => (
                  <li key={i} className="flex items-center gap-3 text-sm text-gray-600 font-light">
                    <CheckCircle2 size={16} className="text-[#C5A059]" /> {feature}
                  </li>
                ))}
              </ul>
              <Link to="/booking" className="w-full py-4 rounded-xl border border-gray-200 text-gray-900 font-bold hover:bg-[#C5A059] hover:border-[#C5A059] hover:text-white transition-colors text-xs uppercase tracking-widest bg-gray-50 block text-center">
                Book Transfer
              </Link>
            </div>

            {/* Full Day Nairobi Card */}
            <div className="bg-white p-10 md:p-12 rounded-[2.5rem] shadow-[0_20px_60px_-15px_rgba(197,160,89,0.2)] relative transform lg:-translate-y-6 border border-[#C5A059]/30 group hover:-translate-y-8 transition-all duration-500 z-10">
              <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-[#C5A059] text-white text-[10px] font-bold uppercase tracking-widest px-6 py-2 rounded-full shadow-lg flex items-center gap-2">
                <Star size={12} fill="white" /> Best Value
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-2 text-center">Full Day Nairobi</h3>
              <p className="text-gray-500 text-sm mb-8 font-light text-center">8 hours chauffeur-driven service within Nairobi & environs.</p>
              <div className="mb-10 text-center">
                <div className="text-5xl font-black text-[#C5A059]">{formatKesFromCents(1200000, { inline: true, usdClassName: 'text-5xl font-black text-[#C5A059]', kesClassName: 'text-sm text-[#C5A059]/70 font-normal' })}</div>
                <span className="text-gray-400 text-xs tracking-widest uppercase block mt-3">8 Hours & Up to 100kms</span>
              </div>
              <ul className="space-y-4 mb-10">
                {['Premium SUV Fleet Only', 'Elite, professional local chauffeurs', 'Flexible routing & unlimited stops', 'Free Wi-Fi & Refreshments', 'Priority Booking Status'].map((feature, i) => (
                  <li key={i} className="flex items-center gap-3 text-sm text-gray-700 font-light">
                    <CheckCircle2 size={16} className="text-[#C5A059]" /> {feature}
                  </li>
                ))}
              </ul>
              <Link to="/booking" className="w-full py-4 rounded-xl bg-[#C5A059] text-white font-bold hover:bg-gray-900 transition-colors text-xs uppercase tracking-widest shadow-lg block text-center">
                Book Full Day
              </Link>
            </div>

            {/* Excursion & Custom Card */}
            <div className="bg-white p-10 rounded-[2.5rem] border border-gray-100 relative group hover:-translate-y-2 hover:shadow-[0_20px_50px_rgba(0,0,0,0.05)] hover:border-[#C5A059]/30 transition-all duration-500 shadow-sm">
              <h3 className="text-2xl font-bold text-gray-900 mb-2">Excursion & Custom</h3>
              <p className="text-gray-500 text-sm mb-8 font-light">Short errands or tailor-made safari itineraries.</p>
              <div className="mb-10">
                <div className="text-4xl font-black text-gray-900">From {formatKesFromCents(500000, { inline: true, usdClassName: 'text-4xl font-black text-gray-900', kesClassName: 'text-sm text-gray-400 font-normal' })}</div>
                <span className="text-gray-400 text-xs tracking-widest uppercase block mt-2">Excursions & Safaris</span>
              </div>
              <ul className="space-y-4 mb-10">
                {[`Excursions (Max 3 hrs) ${formatKesFromCents(500000, { inline: true, usdClassName: 'font-semibold', kesClassName: 'text-xs text-gray-400 font-normal' }).props.children[0].props.children}`, 'Dinner, shopping & quick errands', 'Custom Safari itineraries', 'Wedding travel & special events'].map((feature, i) => (
                  <li key={i} className="flex items-center gap-3 text-sm text-gray-600 font-light">
                    <CheckCircle2 size={16} className="text-[#C5A059]" /> {feature}
                  </li>
                ))}
              </ul>
              <Link to="/booking" className="w-full py-4 rounded-xl border border-gray-200 text-gray-900 font-bold hover:bg-[#C5A059] hover:border-[#C5A059] hover:text-white transition-colors text-xs uppercase tracking-widest bg-gray-50 block text-center">
                Book Excursion
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 3. PROPERTY PARTNERSHIP (Staggered Image Layout) */}
      <section className="py-24 px-6 relative" id="hotels">
        <div className="max-w-7xl mx-auto">
          <div className="bg-white/90 backdrop-blur-xl rounded-[3rem] p-8 md:p-16 border border-gray-100 shadow-[0_20px_60px_-15px_rgba(0,0,0,0.05)] relative overflow-hidden group hover:border-[#C5A059]/30 transition-colors duration-700">
            <div className="absolute -top-24 -right-24 w-96 h-96 bg-[#C5A059] opacity-10 rounded-full blur-[100px] transition-all duration-700 group-hover:scale-110"></div>
            
            <div className="relative z-10 flex flex-col lg:flex-row gap-16 items-center">
              
              {/* LEFT SIDE: Text and Benefits */}
              <div className="flex-1 w-full text-center lg:text-left">
                <span className="text-[#B35A38] font-bold tracking-[.3em] text-[10px] uppercase mb-4 block">B2B Partnerships</span>
                <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6 leading-tight font-serif">
                  Elevate Your <br className="hidden lg:block"/>Guest Experience.
                </h2>
                <p className="text-gray-600 font-light leading-relaxed mb-10 text-sm md:text-base max-w-xl mx-auto lg:mx-0">
                  Do you own a premium Hotel, Boutique Airbnb, or Lodge in Kenya? Partner with Jamupet Transit to offer your guests seamless, reliable transportation from the moment they land at JKIA straight to your doorstep. 
                </p>
                
                {/* Benefits Stacked */}
                <div className="space-y-4 mb-10 max-w-xl mx-auto lg:mx-0">
                  <PartnerBenefit 
                    icon={<Building size={20} className="text-[#C5A059]" />}
                    title="Direct Client Connections"
                    desc="Provide immense value to your guests by solving their logistical headaches before they arrive."
                  />
                  <PartnerBenefit 
                    icon={<TrendingUp size={20} className="text-[#C5A059]" />}
                    title="Zero Hassle, High Reward"
                    desc="We handle the driving, the tracking, and the luggage. You get the 5-star review."
                  />
                  <PartnerBenefit 
                    icon={<ShieldCheck size={20} className="text-[#C5A059]" />}
                    title="Guaranteed Vetting"
                    desc="Rest easy knowing your guests are handled by verified, professional Kenyan chauffeurs."
                  />
                </div>

                <button 
                  onClick={handlePropertyListing}
                  className="bg-[#C5A059] text-white px-8 py-4 rounded-xl font-bold hover:bg-gray-900 transition-all flex items-center justify-center lg:justify-start gap-3 w-full sm:w-auto text-xs uppercase tracking-widest shadow-[0_10px_30px_rgba(197,160,89,0.3)] mx-auto lg:mx-0"
                >
                  List Your Property <ArrowRight size={16} />
                </button>
              </div>

              {/* RIGHT SIDE: Staggered Overlapping Images */}
              <div className="flex-1 w-full relative h-[400px] md:h-[600px] hidden sm:block">
                
                {/* Main Large Image (Top Right) */}
                <div className="absolute top-0 right-0 w-[75%] h-[80%] rounded-[2rem] overflow-hidden shadow-2xl border border-gray-100 z-10 group-hover:-translate-y-2 transition-transform duration-700">
                  <img 
                    src="/assets/b2b-property-transfer-partnerships.webp" 
                    alt="Luxury Hotel" 
                    className="w-full h-full object-cover"
                    onError={(e) => { e.target.src = "https://images.unsplash.com/photo-1542314831-c6a4203251f8?q=80&w=800"; }}
                  />
                </div>
                
                {/* Secondary Small Image (Bottom Left, Overlapping) */}
                <div className="absolute bottom-0 left-0 w-[60%] h-[55%] rounded-[2rem] overflow-hidden shadow-2xl border-[8px] border-white z-20 group-hover:translate-x-3 transition-transform duration-700">
                  <img 
                    src="/assets/premium-hotel-partnerships-kenya.webp" 
                    alt="Guest Transfer" 
                    className="w-full h-full object-cover"
                    onError={(e) => { e.target.src = "https://images.unsplash.com/photo-1566073771259-6a8506099945?q=80&w=800"; }}
                  />
                </div>

                {/* Subtle Decorative Pattern Grid */}
                <div className="absolute -bottom-8 -right-8 w-40 h-40 bg-[radial-gradient(circle,#C5A059_2px,transparent_2px)] [background-size:16px_16px] opacity-20 z-0 group-hover:opacity-40 transition-opacity duration-700"></div>
              </div>

            </div>
          </div>
        </div>
      </section>
{/* 4. FLEET MANAGEMENT PARTNERSHIP (Zig-Zag Layout) */}
      <section className="py-24 px-6 relative mb-16" id="fleet">
        <div className="max-w-7xl mx-auto">
          {/* Base Container - md:flex-row is standard (Image Left, Text Right) */}
          <div className="bg-white/90 backdrop-blur-xl rounded-[3rem] p-8 md:p-16 border border-gray-100 shadow-[0_20px_60px_-15px_rgba(0,0,0,0.05)] relative overflow-hidden group hover:border-[#B35A38]/30 transition-colors duration-700">
            <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-[#B35A38] opacity-10 rounded-full blur-[100px] transition-all duration-700 group-hover:scale-110"></div>
            
            <div className="relative z-10 flex flex-col md:flex-row gap-16 items-center">
              
              {/* LEFT SIDE: Cinematic Single Image */}
              <div className="flex-1 w-full relative h-[300px] md:h-[500px]">
                <div className="absolute inset-0 rounded-[2rem] overflow-hidden shadow-2xl border border-gray-100 z-10 group-hover:scale-105 transition-transform duration-700">
                  <img 
                    src="/assets/kenya-premium-fleet-management.webp" 
                    alt="Premium Vehicle at Golden Hour" 
                    className="w-full h-full object-cover grayscale opacity-80 group-hover:grayscale-0 group-hover:opacity-100 transition-all duration-700"
                    onError={(e) => { e.target.src = "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?q=80&w=800"; }}
                  />
                  {/* Subtle vignette for editorial feel */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent"></div>
                </div>
              </div>

              {/* RIGHT SIDE: Text and Benefits */}
              <div className="flex-1 text-center md:text-left">
                <span className="text-[#B35A38] font-bold tracking-[.3em] text-[10px] uppercase mb-4 block">Asset Management</span>
                <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6 leading-tight font-serif">
                  Turn Your Vehicle <br/>Into Revenue.
                </h2>
                <p className="text-gray-600 font-light leading-relaxed mb-10 text-sm md:text-base max-w-xl mx-auto md:mx-0">
                  Partner with Jamupet Transit to monetize your premium SUV, Van, or Executive Sedan. We handle the vetting, the driving, and the maintenance, ensuring your asset is protected while generating consistent, high-yield returns.
                </p>

                {/* Benefits Stacked */}
                <div className="space-y-4 mb-10 max-w-xl mx-auto md:mx-0">
                  <PartnerBenefit 
                    icon={<ShieldCheck size={20} className="text-[#B35A38]" />}
                    title="Comprehensive Protection"
                    desc="Your vehicle is fully insured and monitored with state-of-the-art GPS tracking at all times."
                  />
                  <PartnerBenefit 
                    icon={<Users size={20} className="text-[#B35A38]" />}
                    title="Driven by Professionals"
                    desc="Only our elite, rigorously vetted chauffeurs will ever get behind the wheel of your asset."
                  />
                  <PartnerBenefit 
                    icon={<TrendingUp size={20} className="text-[#B35A38]" />}
                    title="Transparent Payouts"
                    desc="Access clear, itemized monthly reports of your vehicle's earnings and maintenance schedules."
                  />
                </div>

                <button 
                  onClick={handleFleetPartnership}
                  className="bg-gray-900 text-white px-8 py-4 rounded-xl font-bold hover:bg-[#C5A059] transition-all flex items-center justify-center md:justify-start gap-3 w-full sm:w-auto text-xs uppercase tracking-widest shadow-lg mx-auto md:mx-0"
                >
                  Partner Your Vehicle <ArrowRight size={16} />
                </button>
              </div>
              
            </div>
          </div>
        </div>
      </section>

      {/* 5. CLIENT REVIEWS SECTION */}
      <ClientReviews />
    </div>
  );
}

// Light Theme Partner Benefit Micro-Component
function PartnerBenefit({ icon, title, desc }) {
  return (
    <div className="bg-gray-50 border border-gray-100 p-5 rounded-2xl flex gap-4 items-start hover:bg-white hover:shadow-md hover:border-[#C5A059]/20 transition-all duration-300">
      <div className="mt-1 bg-white p-3 rounded-xl border border-gray-100 shadow-sm flex-shrink-0">{icon}</div>
      <div>
        <h4 className="text-gray-900 font-bold text-base mb-1">{title}</h4>
        <p className="text-gray-500 font-light text-xs md:text-sm leading-relaxed">{desc}</p>
      </div>
    </div>
  );
}
