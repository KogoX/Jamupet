import { Link } from "react-router-dom";
import { ArrowRight, BriefcaseBusiness, CarFront, Headset, ShieldCheck } from "lucide-react";
import SEO from "../components/SEO";
import BackButton from "../components/BackButton";

const teams = [
  {
    title: "Professional Chauffeurs",
    description: "Experienced local drivers who make punctuality, discretion, and passenger safety part of every journey.",
    icon: CarFront,
  },
  {
    title: "Travel Operations",
    description: "A coordination team that helps plan pickups, routes, and vehicle arrangements across Kenya.",
    icon: BriefcaseBusiness,
  },
  {
    title: "Customer Support",
    description: "A support team ready to help with booking questions, trip updates, and service requests.",
    icon: Headset,
  },
  {
    title: "Safety and Fleet",
    description: "The people responsible for keeping vehicles prepared and journeys comfortable and dependable.",
    icon: ShieldCheck,
  },
];

export default function TeamPage() {
  return (
    <main className="min-h-screen bg-[#FDFCFB] px-4 pb-20 pt-32 text-gray-900 sm:px-6 sm:pt-36">
      <SEO
        title="Our Team | Jamupet Transit Kenya"
        description="Meet the professional chauffeurs, travel operations, customer support, and fleet teams behind Jamupet Transit journeys across Kenya."
        canonical="https://www.jamupettransit.com/team"
      />
      <BackButton />
      <div className="mx-auto max-w-5xl">
        <p className="text-xs font-bold uppercase tracking-[0.24em] text-[#9A783A]">The people behind every journey</p>
        <h1 className="mt-3 max-w-3xl font-serif text-4xl font-semibold leading-tight sm:text-6xl">Our Team</h1>
        <p className="mt-5 max-w-2xl text-base leading-7 text-gray-600 sm:text-lg">
          Jamupet Transit brings together professional chauffeurs and travel specialists to make private transport across Kenya feel seamless, safe, and personal.
        </p>

        <section aria-label="Jamupet Transit teams" className="mt-10 overflow-hidden rounded-2xl border border-[#E5E0D6] bg-white shadow-[0_12px_36px_rgba(30,25,15,0.06)]">
          {teams.map(({ title, description, icon: Icon }) => (
            <article key={title} className="flex items-start gap-4 border-b border-[#EAE7E0] px-5 py-6 last:border-b-0 sm:gap-5 sm:px-7">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F7F2E7] text-[#A47E36]"><Icon size={21} strokeWidth={1.7} /></span>
              <div>
                <h2 className="text-lg font-semibold">{title}</h2>
                <p className="mt-1 text-sm leading-6 text-gray-600">{description}</p>
              </div>
            </article>
          ))}
        </section>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link to="/about" className="inline-flex items-center gap-2 rounded-lg bg-[#171613] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#9A783A]">Who We Are <ArrowRight size={16} /></Link>
          <Link to="/support" className="inline-flex items-center gap-2 rounded-lg border border-stone-300 px-5 py-3 text-sm font-semibold text-gray-800 transition hover:border-[#C5A059] hover:text-[#8A682D]">Contact Us <ArrowRight size={16} /></Link>
        </div>
      </div>
    </main>
  );
}
