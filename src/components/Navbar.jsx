import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { HashLink } from "react-router-hash-link";
import { Menu, X, ChevronDown, User, BookMarked, LogOut } from "lucide-react";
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
                        <div className="px-4 py-3 border-b border-white/10">
                          <p className="text-white text-sm font-semibold truncate">
                            {user.user_metadata?.full_name || user.user_metadata?.name || user.email?.split('@')[0]}
                          </p>
                          <p className="text-white/50 text-xs truncate">{user.email}</p>
                        </div>
                        <Link
                          to="/bookings"
                          onClick={() => setShowMobileProfile(false)}
                          className="flex items-center gap-2 px-4 py-2.5 text-sm text-white/80 hover:text-white hover:bg-white/8 transition-all"
                        >
                          <BookMarked size={14} className="text-[#C5A059]" />
                          My Bookings
                        </Link>
                        <button
                          onClick={async () => { await authContext.signOut(); setShowMobileProfile(false); navigate('/'); }}
                          className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-all border-t border-white/10"
                        >
                          <LogOut size={14} />
                          Sign Out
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
      <div className={`fixed inset-0 z-[2999] flex flex-col justify-start items-center bg-[#050505]/95 backdrop-blur-2xl transition-all duration-500 ease-in-out overflow-y-auto pt-24 pb-12 ${
        isOpen ? "opacity-100 visible" : "opacity-0 invisible pointer-events-none"
      }`}>
        <div className="flex flex-col items-center gap-6 w-full px-6">
          <Link to="/" onClick={() => setIsOpen(false)} className="text-2xl font-serif text-white hover:text-[#C5A059] transition-colors">Home</Link>
          <Link to="/about" onClick={() => setIsOpen(false)} className="text-2xl font-serif text-white hover:text-[#C5A059] transition-colors">About Us</Link>
          <div className="w-12 h-[1px] my-2 bg-white/10" />
          <Link to="/services" onClick={() => setIsOpen(false)} className="text-2xl font-serif text-[#C5A059]">Our Services</Link>
          {serviceItems.map((item) => (
            <HashLink key={item.name} smooth to={item.hash} onClick={() => setIsOpen(false)} className="text-sm font-light uppercase tracking-widest text-gray-400 hover:text-white">
              {item.name}
            </HashLink>
          ))}
          <div className="w-12 h-[1px] my-2 bg-white/10" />
          <Link to="/destinations" onClick={() => setIsOpen(false)} className="text-2xl font-serif text-white hover:text-[#C5A059] transition-colors">Destinations</Link>
          {user && (
            <>
              <Link to="/bookings" onClick={() => setIsOpen(false)} className="relative text-2xl font-serif text-white hover:text-[#C5A059] transition-colors">
                My Bookings
                {unpaidCount > 0 && (
                  <span className="absolute -top-2 -right-5 min-w-[18px] h-[18px] px-1 flex items-center justify-center rounded-full bg-[#C5A059] text-black text-[10px] font-bold shadow-md">
                    {unpaidCount > 9 ? '9+' : unpaidCount}
                  </span>
                )}
              </Link>
              <Link to="/profile" onClick={() => setIsOpen(false)} className="text-2xl font-serif text-white hover:text-[#C5A059] transition-colors">Profile</Link>
            </>
          )}
          
          <div className="flex flex-col gap-4 mt-6 w-full max-w-[250px]">
            {!user ? (
              <button 
                onClick={() => { setIsOpen(false); openSignIn(); }}
                className="w-full py-4 rounded-2xl text-xs font-bold uppercase tracking-[0.2em] transition-all border bg-transparent border-white/20 text-white hover:bg-white/10"
              >
                Client Login
              </button>
            ) : (
              <button 
                onClick={async () => { await authContext.signOut(); setIsOpen(false); navigate('/'); }}
                className="w-full py-4 rounded-2xl text-xs font-bold uppercase tracking-[0.2em] transition-all border bg-transparent border-red-500/50 text-red-400 hover:bg-red-500/10"
              >
                Sign Out
              </button>
            )}
            <button 
              onClick={() => { setIsOpen(false); navigate("/booking"); }}
              className="w-full py-4 rounded-2xl text-xs font-bold uppercase tracking-[0.2em] transition-all shadow-lg bg-[#C5A059] text-black hover:bg-white"
            >
              Book Now
            </button>
          </div>
        </div>
      </div>

    </>
  );
}
