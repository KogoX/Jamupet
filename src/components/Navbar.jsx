import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { HashLink } from "react-router-hash-link";
import { Menu, X, ChevronDown, ChevronRight, User, BookMarked, LogOut } from "lucide-react";
import { useAuthContext } from "../context/AuthContext";
import { useUnpaidBookingsCount } from "../hooks/useUnpaidBookingsCount";
import { promptGoogleOneTap } from "./GoogleOneTap";
import UserProfile from "./UserProfile";

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [showMobileProfile, setShowMobileProfile] = useState(false);
  
  const location = useLocation();
  const navigate = useNavigate();
  
  const authContext = useAuthContext();
  const user = authContext ? authContext.user : null;
  const unpaidCount = useUnpaidBookingsCount();

  const openSignIn = () => {
    const currentRoute = `${location.pathname}${location.search}${location.hash}`;
    if (location.pathname !== "/auth") sessionStorage.setItem("auth-return-to", currentRoute);
    promptGoogleOneTap();
    navigate("/auth?mode=signin");
  };

  // Close mobile menu when route changes
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsOpen(false);
    }, 0);
    return () => clearTimeout(timer);
  }, [location.pathname, location.hash]);

  const serviceItems = [
    { name: "Airport Transfers", hash: "/services#transfers" },
    { name: "Chauffeur Rentals", hash: "/services#rentals" },
    { name: "Hotel Partnerships", hash: "/services#hotels" },
    { name: "Fleet Management", hash: "/services#fleet" },
  ];

  const getLinkClass = (path) => {
    const isActive = location.pathname === path;
    return `rounded-full px-3 py-2 text-[10px] uppercase tracking-[0.15em] font-bold transition-all duration-300 ${
      isActive
        ? "text-[#F0CF79] bg-[#C5A059]/10 shadow-[inset_0_0_0_1px_rgba(197,160,89,0.16)]"
        : "text-white/70 hover:text-white hover:bg-white/[0.06]"
    }`;
  };

  return (
    <>
      {/* Fixed Header */}
      <nav className="fixed inset-x-0 top-0 z-[3000] h-[68px] border-b border-white/[0.08] bg-[#080807]/85 shadow-[0_8px_32px_rgba(0,0,0,0.24)] backdrop-blur-2xl">
        <div className="mx-auto flex h-full max-w-[1440px] items-center justify-between px-4 sm:px-6 lg:px-10">
          
          <Link to="/" className="group flex shrink-0 items-center gap-2.5">
            <img src="/jamupet-favicon.svg" alt="" width="42" height="36" className="h-9 w-10 object-contain transition-transform duration-300 group-hover:scale-105" />
            <span className="flex flex-col leading-none">
              <span className="text-[13px] font-bold tracking-[0.12em] text-white">JAMUPET</span>
              <span className="mt-1 text-[8px] font-semibold tracking-[0.29em] text-[#C5A059]">TRANSIT</span>
            </span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden lg:flex items-center gap-3 xl:gap-6">
            
            <div className="flex items-center gap-1 rounded-full border border-white/[0.08] bg-white/[0.035] p-1">
              <Link to="/" className={getLinkClass("/")}>Home</Link>
              <Link to="/about" className={getLinkClass("/about")}>About</Link>
              
              {/* Services Dropdown */}
              <div className="group relative">
                <HashLink to="/services" className={`flex items-center gap-1.5 ${getLinkClass("/services")}`}>
                  Services 
                  <ChevronDown size={14} className="group-hover:rotate-180 transition-transform duration-300" />
                </HashLink>
                
                <div className="absolute top-full left-0 w-full h-6" />
                
                <div className="absolute hidden group-hover:block w-64 top-full left-0 pt-3 z-50">
                  <div className="flex flex-col rounded-2xl overflow-hidden shadow-2xl border bg-[#111]/95 backdrop-blur-xl border-white/10">
                    {serviceItems.map((item, idx) => (
                      <HashLink 
                        key={item.name} 
                        smooth 
                        to={item.hash} 
                        className={`px-5 py-3 text-[11px] uppercase tracking-widest transition-all text-gray-300 hover:text-[#C5A059] hover:bg-white/5 ${idx !== serviceItems.length - 1 ? 'border-b border-white/5' : ''}`}
                      >
                        {item.name}
                      </HashLink>
                    ))}
                  </div>
                </div>
              </div>

              <Link to="/destinations" className={getLinkClass("/destinations")}>Destinations</Link>

              {/* My Bookings with badge */}
              {user && (
              <Link to="/bookings" className={`relative ${getLinkClass("/bookings")}`}>
                  My Bookings
                  {unpaidCount > 0 && (
                    <span className="absolute -top-2.5 -right-3 min-w-[16px] h-4 px-1 flex items-center justify-center rounded-full bg-[#C5A059] text-black text-[9px] font-bold shadow-md">
                      {unpaidCount > 9 ? '9+' : unpaidCount}
                    </span>
                  )}
                </Link>
              )}
            </div>

            <div className="flex items-center gap-3 border-l border-white/10 pl-4 xl:pl-6">
              <button 
                onClick={() => navigate("/booking")}
                className="rounded-full border border-[#E4C36E]/70 bg-gradient-to-br from-[#D9B75F] to-[#B48A39] px-5 py-2.5 text-[10px] font-bold uppercase tracking-[0.16em] text-[#17130b] shadow-[0_4px_18px_rgba(197,160,89,0.18)] transition hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(197,160,89,0.3)]"
              >
                Book Now
              </button>

              {user ? (
                <UserProfile />
              ) : (
                <button
                  onClick={openSignIn}
                  className="group relative flex items-center justify-center p-2.5 rounded-full border transition-all duration-300 hover:scale-105 bg-white/5 border-white/20 hover:border-[#C5A059] hover:bg-[#C5A059]/10"
                  title="Client Login"
                >
                  <User size={18} className="text-white group-hover:text-[#C5A059] transition-colors" />
                </button>
              )}
            </div>

          </div>

          {/* Mobile right side: bookings icon + hamburger */}
          <div className="lg:hidden flex items-center gap-3">
            {user && (
              <Link
                to="/bookings"
                className="relative flex items-center justify-center w-9 h-9 rounded-lg bg-white/8 border border-white/15 hover:border-[#C5A059]/50 hover:bg-[#C5A059]/10 transition-all duration-200"
                title="My Bookings"
              >
                <BookMarked size={18} className="text-[#C5A059]" />
                {unpaidCount > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 min-w-[16px] h-4 px-1 flex items-center justify-center rounded-full bg-[#C5A059] text-black text-[9px] font-bold shadow-md">
                    {unpaidCount > 9 ? '9+' : unpaidCount}
                  </span>
                )}
              </Link>
            )}

            {/* Profile icon — mobile (simple icon only, no avatar) */}
            <div className="relative">
              {user ? (
                <>
                  <button
                    onClick={() => setShowMobileProfile(!showMobileProfile)}
                    className="flex items-center justify-center w-9 h-9 rounded-lg bg-white/8 border border-white/15 hover:border-[#C5A059]/50 hover:bg-[#C5A059]/10 transition-all duration-200"
                    title="Account"
                  >
                    <User size={18} className="text-[#C5A059]" />
                  </button>

                  {/* Compact dropdown */}
                  {showMobileProfile && (
                    <>
                      <div
                        className="fixed inset-0 z-[3998]"
                        onClick={() => setShowMobileProfile(false)}
                      />
                      <div className="absolute right-0 mt-2 w-52 bg-[#111]/95 backdrop-blur-xl rounded-xl border border-white/15 shadow-2xl z-[3999] overflow-hidden">
                        <Link
                          to="/profile"
                          onClick={() => setShowMobileProfile(false)}
                          className="flex items-center gap-2 px-4 py-3 text-sm text-white/80 hover:text-white hover:bg-white/8 transition-all"
                        >
                          <User size={14} className="text-[#C5A059]" />
                          Profile
                        </Link>
                        <button
                          onClick={async () => { await authContext.signOut(); setShowMobileProfile(false); navigate('/'); }}
                          className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-all border-t border-white/10"
                        >
                          <LogOut size={14} />
                          Logout
                        </button>
                      </div>
                    </>
                  )}
                </>
              ) : (
                <button
                  onClick={openSignIn}
                  className="flex items-center justify-center w-9 h-9 rounded-lg bg-white/8 border border-white/15 hover:border-[#C5A059]/50 hover:bg-[#C5A059]/10 transition-all duration-200"
                  title="Login"
                >
                  <User size={18} className="text-white" />
                </button>
              )}
            </div>

            <button 
              className="text-white hover:text-[#C5A059] transition-colors" 
              onClick={() => setIsOpen(!isOpen)}
            >
              {isOpen ? <X size={28} /> : <Menu size={28} />}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Menu */}
      <div className={`fixed inset-0 z-[2999] flex flex-col bg-[#080807] transition-all duration-300 ease-in-out lg:hidden ${
        isOpen ? "opacity-100 visible" : "opacity-0 invisible pointer-events-none"
      }`}>
        <div className="flex h-[68px] shrink-0 items-center justify-between border-b border-white/10 px-5">
          <Link to="/" onClick={() => setIsOpen(false)} className="flex items-center gap-2.5">
            <img src="/jamupet-favicon.svg" alt="" width="38" height="34" className="h-8 w-9 object-contain" />
            <span className="flex flex-col leading-none">
              <span className="text-[12px] font-bold tracking-[0.12em] text-white">JAMUPET</span>
              <span className="mt-1 text-[8px] font-semibold tracking-[0.29em] text-[#C5A059]">TRANSIT</span>
            </span>
          </Link>
          <button onClick={() => setIsOpen(false)} aria-label="Close menu" className="rounded-full p-2 text-white/80 hover:bg-white/10 hover:text-[#C5A059]">
            <X size={27} />
          </button>
        </div>

        <div className="flex-1 overflow-hidden px-5 pt-5">
          <nav aria-label="Mobile navigation" className="divide-y divide-white/[0.08]">
            <Link to="/" onClick={() => setIsOpen(false)} className="flex h-12 items-center text-[17px] font-medium text-white hover:text-[#C5A059]">Home</Link>
            <Link to="/about" onClick={() => setIsOpen(false)} className="flex h-12 items-center text-[17px] font-medium text-white hover:text-[#C5A059]">Who We Are</Link>
            <Link to="/team" onClick={() => setIsOpen(false)} className="flex h-12 items-center text-[17px] font-medium text-white hover:text-[#C5A059]">Our Team</Link>
            <Link to="/services" onClick={() => setIsOpen(false)} className="flex h-12 items-center justify-between text-[17px] font-medium text-white hover:text-[#C5A059]">Our Services <ChevronDown size={17} className="text-[#C5A059]" /></Link>
            <Link to="/destinations" onClick={() => setIsOpen(false)} className="flex h-12 items-center text-[17px] font-medium text-white hover:text-[#C5A059]">Destinations</Link>
            <button onClick={() => { setIsOpen(false); navigate("/booking"); }} className="flex h-12 w-full items-center justify-between text-left text-[17px] font-semibold text-[#C5A059] hover:text-[#E4C36E]">Book Now <ChevronRight size={18} /></button>
            {user && <Link to="/bookings" onClick={() => setIsOpen(false)} className="flex h-12 items-center justify-between text-[17px] font-medium text-white hover:text-[#C5A059]">My Bookings {unpaidCount > 0 && <span className="rounded-full bg-[#C5A059] px-2 py-0.5 text-xs font-bold text-black">{unpaidCount > 9 ? '9+' : unpaidCount}</span>}</Link>}
            {user && <Link to="/profile" onClick={() => setIsOpen(false)} className="flex h-12 items-center text-[17px] font-medium text-white hover:text-[#C5A059]">Profile</Link>}
          </nav>
        </div>

        <div className="shrink-0 border-t border-white/10 p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
          {!user ? (
            <button onClick={() => { setIsOpen(false); openSignIn(); }} className="w-full rounded-xl bg-[#C5A059] py-3.5 text-sm font-bold uppercase tracking-[0.14em] text-[#17130b] transition hover:bg-[#E4C36E]">Sign in</button>
          ) : (
            <button onClick={async () => { await authContext.signOut(); setIsOpen(false); navigate('/'); }} className="w-full rounded-xl border border-white/15 py-3.5 text-sm font-bold uppercase tracking-[0.14em] text-white transition hover:border-[#C5A059] hover:text-[#C5A059]">Sign out</button>
          )}
        </div>
      </div>

    </>
  );
}
