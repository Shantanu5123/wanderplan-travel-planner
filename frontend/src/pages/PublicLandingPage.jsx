import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useRouter } from '../services/router';
import { useAuth } from '../context/AuthContext';
import { CURATED_ITINERARIES } from './ExplorePage';
import {
  MapPin,
  Calendar,
  ArrowRight,
  Compass,
  CheckCircle2,
  Clock,
  DollarSign,
  Users,
  Navigation,
  Sun,
  CloudSun,
  MessageSquare,
  Utensils,
  Camera,
} from 'lucide-react';

const TIMELINE_DAYS = [
  {
    day: '01',
    date: 'Day 1 · Arrival & Old Town',
    destination: 'Kyoto — Higashiyama & Gion',
    image: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=900&q=80',
    weather: '21°C Clear',
    estCost: '$85 / day',
    stops: [
      { time: 'Morning', title: 'Fushimi Inari-taisha Trail', tip: 'Arrive by 7:30 AM for quiet paths' },
      { time: 'Afternoon', title: 'Kiyomizu-dera Wooden Terrace', tip: 'Overlook above the cedar valley' },
      { time: 'Evening', title: 'Gion Lantern Walk & Ramen', tip: 'Small alley noodle shops off Hanamikoji' },
    ],
  },
  {
    day: '02',
    date: 'Day 2 · Bamboo Groves & Gardens',
    destination: 'Arashiyama & Kinkaku-ji',
    image: 'https://images.unsplash.com/photo-1545569341-9eb8b30979d9?auto=format&fit=crop&w=900&q=80',
    weather: '19°C Mild',
    estCost: '$95 / day',
    stops: [
      { time: 'Morning', title: 'Arashiyama Bamboo Grove', tip: 'Rent bicycles near Saga-Arashiyama' },
      { time: 'Afternoon', title: 'Kinkaku-ji Pavilion', tip: 'Clear pond reflections before 3:00 PM' },
      { time: 'Evening', title: 'Uji Matcha & Katsura River', tip: 'Walk across Togetsukyo Bridge at dusk' },
    ],
  },
  {
    day: '03',
    date: 'Day 3 · Coastal Cliffs',
    destination: 'Amalfi Coast — Positano & Ravello',
    image: 'https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=900&q=80',
    weather: '24°C Breeze',
    estCost: '$180 / day',
    stops: [
      { time: 'Morning', title: 'Path of the Gods Ridge Walk', tip: 'Carry water and trail footwear' },
      { time: 'Afternoon', title: 'Villa Cimbrone Gardens', tip: 'Terrace of Infinity coastal overlook' },
      { time: 'Evening', title: 'Ravello Terrace Dinner', tip: 'Reserve cliffside tables before sunset' },
    ],
  },
  {
    day: '04',
    date: 'Day 4 · Glaciers & Coast',
    destination: 'Reykjavik & South Coast',
    image: 'https://images.unsplash.com/photo-1504829857797-ddff29c27927?auto=format&fit=crop&w=900&q=80',
    weather: '6°C Crisp',
    estCost: '$210 / day',
    stops: [
      { time: 'Morning', title: 'Skógafoss & Seljalandsfoss', tip: 'Bring a waterproof outer layer' },
      { time: 'Afternoon', title: 'Reynisfjara Black Sand Beach', tip: 'Keep well back from sneaker waves' },
      { time: 'Evening', title: 'Geothermal Lagoon', tip: 'Evening soak under clear northern skies' },
    ],
  },
];

const REVEAL_TRANSITION = { duration: 0.45, ease: [0.22, 1, 0.36, 1] };

export default function PublicLandingPage() {
  const { navigate } = useRouter();
  const { user, loginAsGuest } = useAuth();

  useEffect(() => {
    if (user && !user.isGuest) {
      navigate('/plan');
    }
  }, [user, navigate]);

  const [destination, setDestination] = useState('');
  const [startDate, setStartDate] = useState('2026-12-10');
  const [endDate, setEndDate] = useState('2026-12-14');
  const [budget, setBudget] = useState('moderate');
  const [travelers, setTravelers] = useState('2 Travelers');

  const handleHeroSearchSubmit = (e) => {
    e.preventDefault();
    const dest = destination.trim();
    sessionStorage.setItem(
      'prefill_planner',
      JSON.stringify({
        destination: dest,
        startDate,
        endDate,
        budget,
        travelStyle: 'balanced',
        travelers,
        interests: ['Food & Dining', 'History & Culture', 'Local Hidden Gems'],
      })
    );
    if (user) {
      navigate('/plan');
    } else {
      navigate('/login');
    }
  };

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#0b0e14] text-zinc-100 overflow-x-clip selection:bg-teal-500/25 selection:text-white">
      {/* Quiet Sticky Top Navigation */}
      <header className="sticky top-0 z-50 bg-[#0b0e14]/90 backdrop-blur-md border-b border-white/[0.08]">
        <div className="mx-auto max-w-6xl px-6 h-16 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="flex items-center gap-2.5 text-zinc-100 font-medium text-base tracking-tight cursor-pointer bg-transparent border-0"
          >
            <Compass size={18} strokeWidth={1.6} className="text-teal-400" />
            <span>WanderPlan</span>
          </button>

          <nav className="hidden md:flex items-center gap-6">
            <button
              type="button"
              onClick={() => scrollToSection('itinerary-timeline')}
              className="text-sm font-normal text-zinc-400 hover:text-zinc-100 transition-colors cursor-pointer bg-transparent border-0"
            >
              Timeline
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('engine-features')}
              className="text-sm font-normal text-zinc-400 hover:text-zinc-100 transition-colors cursor-pointer bg-transparent border-0"
            >
              Features
            </button>
            <button
              type="button"
              onClick={() => navigate('/explore')}
              className="text-sm font-normal text-zinc-400 hover:text-zinc-100 transition-colors cursor-pointer bg-transparent border-0"
            >
              Explore
            </button>
            <button
              type="button"
              onClick={() => navigate('/plan')}
              className="text-sm font-normal text-zinc-400 hover:text-zinc-100 transition-colors cursor-pointer bg-transparent border-0"
            >
              Planner
            </button>
          </nav>

          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="text-sm font-medium text-zinc-300 hover:text-white transition-colors cursor-pointer bg-transparent border-0"
            >
              Sign in
            </button>
            <button
              type="button"
              onClick={() => {
                if (!user) loginAsGuest();
                navigate('/plan');
              }}
              className="rounded-lg bg-zinc-100 hover:bg-white text-zinc-950 font-medium text-sm px-4 py-2 transition-colors cursor-pointer border-0"
            >
              Start planning
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section + 4-Field Search Bar */}
      <section className="max-w-6xl mx-auto px-6 pt-16 pb-20 sm:pt-24 sm:pb-24">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={REVEAL_TRANSITION}
          className="max-w-3xl"
        >
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-medium tracking-[-0.02em] text-zinc-50 leading-[1.08]">
            Plan every day of your trip, from weekend escapes to 90-day routes
          </h1>
          <p className="mt-5 text-base sm:text-lg font-normal text-zinc-400 max-w-2xl leading-relaxed">
            Build day-by-day schedules with mapped coordinates, live Open-Meteo forecasts, packing checklists, and local cost estimates in your currency.
          </p>
        </motion.div>

        {/* Structured 4-Field Trip Search Bar */}
        <motion.form
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ ...REVEAL_TRANSITION, delay: 0.08 }}
          onSubmit={handleHeroSearchSubmit}
          className="mt-10 rounded-2xl bg-[#12161f] border border-white/[0.08] p-3"
        >
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-stretch">
            {/* Destination */}
            <div className="md:col-span-3 flex items-center gap-3 rounded-xl bg-[#0b0e14] border border-white/[0.06] px-3.5 py-2.5">
              <MapPin size={16} strokeWidth={1.5} className="text-zinc-400 shrink-0" />
              <div className="w-full min-w-0">
                <label htmlFor="hero-dest" className="block text-xs font-normal text-zinc-400">
                  Destination
                </label>
                <input
                  id="hero-dest"
                  type="text"
                  placeholder="Kyoto, Amalfi, Paris"
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  className="w-full bg-transparent text-sm font-medium text-zinc-100 placeholder:text-zinc-600 focus:outline-none mt-0.5"
                />
              </div>
            </div>

            {/* Dates */}
            <div className="md:col-span-4 flex items-center gap-3 rounded-xl bg-[#0b0e14] border border-white/[0.06] px-3.5 py-2.5">
              <Calendar size={16} strokeWidth={1.5} className="text-zinc-400 shrink-0" />
              <div className="w-full min-w-0">
                <span className="block text-xs font-normal text-zinc-400">Dates</span>
                <div className="flex items-center gap-1.5 text-xs text-zinc-100 font-medium mt-0.5 tabular-nums">
                  <input
                    aria-label="Start date"
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="bg-transparent text-zinc-100 text-xs font-medium focus:outline-none min-w-0 flex-1"
                  />
                  <span className="text-zinc-600 shrink-0">–</span>
                  <input
                    aria-label="End date"
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="bg-transparent text-zinc-100 text-xs font-medium focus:outline-none min-w-0 flex-1 pr-1"
                  />
                </div>
              </div>
            </div>

            {/* Budget */}
            <div className="md:col-span-2 flex items-center gap-3 rounded-xl bg-[#0b0e14] border border-white/[0.06] px-3.5 py-2.5">
              <DollarSign size={16} strokeWidth={1.5} className="text-zinc-400 shrink-0" />
              <div className="w-full min-w-0">
                <label htmlFor="hero-budget" className="block text-xs font-normal text-zinc-400">
                  Budget
                </label>
                <select
                  id="hero-budget"
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                  className="w-full bg-transparent text-sm font-medium text-zinc-100 focus:outline-none cursor-pointer mt-0.5 [&>option]:bg-[#12161f]"
                >
                  <option value="budget">Budget</option>
                  <option value="moderate">Moderate</option>
                  <option value="luxury">Luxury</option>
                </select>
              </div>
            </div>

            {/* Travelers */}
            <div className="md:col-span-2 flex items-center gap-3 rounded-xl bg-[#0b0e14] border border-white/[0.06] px-3.5 py-2.5">
              <Users size={16} strokeWidth={1.5} className="text-zinc-400 shrink-0" />
              <div className="w-full min-w-0">
                <label htmlFor="hero-travelers" className="block text-xs font-normal text-zinc-400">
                  Travelers
                </label>
                <select
                  id="hero-travelers"
                  value={travelers}
                  onChange={(e) => setTravelers(e.target.value)}
                  className="w-full bg-transparent text-sm font-medium text-zinc-100 focus:outline-none cursor-pointer mt-0.5 [&>option]:bg-[#12161f]"
                >
                  <option value="1 Solo">1 Solo</option>
                  <option value="2 Travelers">2 Travelers</option>
                  <option value="3-4 Family">3–4 Family</option>
                  <option value="5+ Group">5+ Group</option>
                </select>
              </div>
            </div>

            {/* Submit CTA */}
            <div className="md:col-span-1 flex">
              <button
                type="submit"
                className="w-full min-h-[48px] rounded-xl bg-zinc-100 hover:bg-white text-zinc-950 font-medium text-sm px-4 py-2.5 flex items-center justify-center gap-1.5 transition-colors cursor-pointer border-0"
                title="Generate itinerary"
              >
                <span className="md:hidden">Plan trip</span>
                <ArrowRight size={16} strokeWidth={1.75} />
              </button>
            </div>
          </div>
        </motion.form>

        {/* Quiet Capability Line */}
        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-zinc-400">
          <span className="flex items-center gap-1.5">
            <Navigation size={14} strokeWidth={1.5} className="text-teal-400" />
            OpenStreetMap route pins
          </span>
          <span className="flex items-center gap-1.5">
            <Sun size={14} strokeWidth={1.5} className="text-zinc-400" />
            Live Open-Meteo forecasts
          </span>
          <span className="flex items-center gap-1.5">
            <MessageSquare size={14} strokeWidth={1.5} className="text-zinc-400" />
            WanderBot concierge
          </span>
        </div>
      </section>

      {/* Vertical Day-by-Day Itinerary Timeline */}
      <section id="itinerary-timeline" className="max-w-5xl mx-auto px-6 py-16 border-t border-white/[0.06]">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={REVEAL_TRANSITION}
          className="mb-12"
        >
          <p className="text-xs font-medium text-teal-400">Sample itinerary format</p>
          <h2 className="mt-2 text-2xl sm:text-3xl font-medium tracking-[-0.015em] text-zinc-50">
            Day-by-day itinerary timeline
          </h2>
          <p className="mt-2 text-sm sm:text-base text-zinc-400 max-w-2xl">
            Each day is organized into morning, afternoon, and evening stops with coordinates, weather, and daily cost estimates.
          </p>
        </motion.div>

        <div className="relative pl-6 sm:pl-10">
          {/* Hairline Vertical Route Spine */}
          <div className="absolute left-3 sm:left-4 top-2 bottom-4 w-px bg-white/[0.1]" />

          <div className="space-y-8">
            {TIMELINE_DAYS.map((item, idx) => (
              <motion.div
                key={item.day}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ ...REVEAL_TRANSITION, delay: idx * 0.04 }}
                className="relative"
              >
                {/* Quiet Numbered Route Node */}
                <div className="absolute -left-[25px] sm:-left-[37px] top-6 w-7 h-7 rounded-full bg-[#12161f] border border-teal-400/60 flex items-center justify-center text-[11px] font-medium text-teal-300 tabular-nums">
                  {item.day}
                </div>

                {/* Destination Card */}
                <div className="rounded-2xl bg-[#12161f] border border-white/[0.08] overflow-hidden hover:border-white/[0.15] transition-colors">
                  <div className="grid grid-cols-1 md:grid-cols-12">
                    <div className="md:col-span-5 relative h-56 md:h-[320px]">
                      <img
                        src={item.image}
                        alt={item.destination}
                        className="w-full h-full object-cover"
                        loading="lazy"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0b0e14]/85 via-transparent to-transparent" />
                      <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-2 tabular-nums">
                        <span className="inline-flex items-center gap-1.5 rounded-md bg-[#0b0e14]/80 border border-white/[0.1] px-2.5 py-1 text-xs font-normal text-zinc-200">
                          <CloudSun size={13} strokeWidth={1.5} className="text-zinc-300" />
                          {item.weather}
                        </span>
                        <span className="inline-flex items-center rounded-md bg-[#0b0e14]/80 border border-white/[0.1] px-2.5 py-1 text-xs font-medium text-teal-300">
                          {item.estCost}
                        </span>
                      </div>
                    </div>

                    <div className="md:col-span-7 p-6 flex flex-col justify-between">
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                          <span className="text-xs font-medium text-teal-400">{item.date}</span>
                          <span className="text-xs text-zinc-500 flex items-center gap-1">
                            <Camera size={12} strokeWidth={1.5} /> 3 stops
                          </span>
                        </div>
                        <h3 className="text-xl font-medium text-zinc-50 mb-4">
                          {item.destination}
                        </h3>

                        <div className="space-y-2.5">
                          {item.stops.map((stop, sIdx) => (
                            <div
                              key={sIdx}
                              className="flex items-start gap-3 rounded-xl bg-[#0b0e14] border border-white/[0.06] p-3"
                            >
                              <span className="shrink-0 w-20 text-xs font-medium text-zinc-400 pt-0.5">
                                {stop.time}
                              </span>
                              <div className="min-w-0">
                                <p className="text-sm font-medium text-zinc-100 leading-snug">{stop.title}</p>
                                <p className="text-xs text-zinc-400 mt-0.5">{stop.tip}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="mt-5 pt-4 border-t border-white/[0.06] flex items-center justify-between">
                        <span className="text-xs text-zinc-400 flex items-center gap-1.5">
                          <Utensils size={13} strokeWidth={1.5} className="text-zinc-400" />
                          Includes transit and dining notes
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            sessionStorage.setItem(
                              'prefill_planner',
                              JSON.stringify({
                                destination: item.destination.split('—')[0].trim(),
                                budget: 'moderate',
                                travelStyle: 'balanced',
                                interests: ['Food & Dining', 'History & Culture', 'Photography'],
                              })
                            );
                            navigate(user ? '/plan' : '/login');
                          }}
                          className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-200 hover:text-white transition-colors cursor-pointer bg-transparent border-0"
                        >
                          <span>Customize plan</span>
                          <ArrowRight size={13} strokeWidth={1.6} />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 4-Pillar Product Walkthrough */}
      <section id="engine-features" className="max-w-6xl mx-auto px-6 py-16 border-t border-white/[0.06]">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={REVEAL_TRANSITION}
          className="mb-14 max-w-2xl"
        >
          <p className="text-xs font-medium text-teal-400">How it works</p>
          <h2 className="mt-2 text-2xl sm:text-3xl font-medium tracking-[-0.015em] text-zinc-50">
            Built for real trip logistics
          </h2>
          <p className="mt-2 text-sm sm:text-base text-zinc-400">
            Four connected tools take you from destination idea to mapped route and packing checklist.
          </p>
        </motion.div>

        <div className="space-y-16">
          {/* 01 Generation */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={REVEAL_TRANSITION}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
          >
            <div className="lg:col-span-5 space-y-3">
              <span className="text-xs font-medium text-zinc-400 tabular-nums">01 · Generation</span>
              <h3 className="text-2xl font-medium text-zinc-50">Day-by-day itinerary builder</h3>
              <p className="text-sm sm:text-base text-zinc-400 leading-relaxed">
                Generate balanced schedules for 2 days or up to 90 days with ticket estimates, dining tips, and optional dietary or mobility preferences.
              </p>
              <div className="flex flex-wrap gap-2 pt-2 text-xs text-zinc-300">
                <span className="rounded-md bg-[#12161f] border border-white/[0.08] px-2.5 py-1">Up to 90 days</span>
                <span className="rounded-md bg-[#12161f] border border-white/[0.08] px-2.5 py-1">Dietary & mobility</span>
                <span className="rounded-md bg-[#12161f] border border-white/[0.08] px-2.5 py-1">8 currencies</span>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="rounded-2xl bg-[#12161f] border border-white/[0.08] p-5">
                <div className="flex items-center justify-between border-b border-white/[0.06] pb-3 mb-4">
                  <span className="text-xs font-medium text-zinc-200">Kyoto · Day 1 schedule</span>
                  <span className="text-xs text-zinc-500">Balanced pace</span>
                </div>
                <div className="space-y-2.5 tabular-nums">
                  <div className="flex items-center justify-between rounded-xl bg-[#0b0e14] border border-white/[0.06] p-3.5">
                    <div>
                      <span className="text-xs text-zinc-400">08:00 · Morning</span>
                      <p className="text-sm font-medium text-zinc-100">Fushimi Inari-taisha Trail</p>
                    </div>
                    <span className="text-xs font-medium text-teal-400">Free</span>
                  </div>
                  <div className="flex items-center justify-between rounded-xl bg-[#0b0e14] border border-white/[0.06] p-3.5">
                    <div>
                      <span className="text-xs text-zinc-400">13:30 · Afternoon</span>
                      <p className="text-sm font-medium text-zinc-100">Nishiki Market & Uji Matcha</p>
                    </div>
                    <span className="text-xs font-medium text-zinc-200">$18</span>
                  </div>
                  <div className="flex items-center justify-between rounded-xl bg-[#0b0e14] border border-white/[0.06] p-3.5">
                    <div>
                      <span className="text-xs text-zinc-400">18:30 · Evening</span>
                      <p className="text-sm font-medium text-zinc-100">Pontocho Alley Dinner</p>
                    </div>
                    <span className="text-xs font-medium text-zinc-200">$32</span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* 02 Navigation */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={REVEAL_TRANSITION}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
          >
            <div className="lg:col-span-7 order-2 lg:order-1">
              <div className="rounded-2xl bg-[#12161f] border border-white/[0.08] p-5">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-medium text-zinc-200 flex items-center gap-1.5">
                    <Navigation size={14} strokeWidth={1.5} className="text-teal-400" /> Leaflet route view
                  </span>
                  <span className="text-xs text-zinc-400 tabular-nums">3 stops mapped</span>
                </div>
                <div className="relative h-52 rounded-xl bg-[#0b0e14] border border-white/[0.06] overflow-hidden flex items-center justify-center">
                  <div
                    className="absolute inset-0 opacity-15"
                    style={{
                      backgroundImage:
                        'linear-gradient(to right, rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.08) 1px, transparent 1px)',
                      backgroundSize: '32px 32px',
                    }}
                  />
                  <svg viewBox="0 0 400 180" className="w-full h-full relative z-10">
                    <path d="M 65 130 Q 155 40 215 95 T 335 55" fill="none" stroke="#2dd4bf" strokeWidth="2.5" strokeDasharray="6 6" />
                    <g transform="translate(65, 130)">
                      <circle r="12" fill="#12161f" stroke="#2dd4bf" strokeWidth="2" />
                      <text textAnchor="middle" dy="4" fill="#f4f4f5" fontSize="11" fontWeight="500">1</text>
                    </g>
                    <g transform="translate(215, 95)">
                      <circle r="12" fill="#12161f" stroke="#2dd4bf" strokeWidth="2" />
                      <text textAnchor="middle" dy="4" fill="#f4f4f5" fontSize="11" fontWeight="500">2</text>
                    </g>
                    <g transform="translate(335, 55)">
                      <circle r="12" fill="#12161f" stroke="#2dd4bf" strokeWidth="2" />
                      <text textAnchor="middle" dy="4" fill="#f4f4f5" fontSize="11" fontWeight="500">3</text>
                    </g>
                  </svg>
                  <div className="absolute bottom-3 left-3 right-3 flex flex-wrap gap-2 justify-between z-20">
                    <span className="rounded-md bg-[#12161f]/90 border border-white/[0.08] px-2.5 py-1 text-[11px] text-zinc-200">1. Fushimi Inari</span>
                    <span className="rounded-md bg-[#12161f]/90 border border-white/[0.08] px-2.5 py-1 text-[11px] text-zinc-200">2. Kiyomizu-dera</span>
                    <span className="rounded-md bg-[#12161f]/90 border border-white/[0.08] px-2.5 py-1 text-[11px] text-zinc-200">3. Gion District</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 order-1 lg:order-2 space-y-3">
              <span className="text-xs font-medium text-zinc-400 tabular-nums">02 · Navigation</span>
              <h3 className="text-2xl font-medium text-zinc-50">Interactive GPS route map</h3>
              <p className="text-sm sm:text-base text-zinc-400 leading-relaxed">
                Every stop plots onto OpenStreetMap with numbered markers. Drag and drop to reorder your day or swap any stop for a fresh alternative.
              </p>
              <div className="flex flex-wrap gap-2 pt-2 text-xs text-zinc-300">
                <span className="rounded-md bg-[#12161f] border border-white/[0.08] px-2.5 py-1">Real coordinates</span>
                <span className="rounded-md bg-[#12161f] border border-white/[0.08] px-2.5 py-1">Drag to reorder</span>
                <span className="rounded-md bg-[#12161f] border border-white/[0.08] px-2.5 py-1">One-click swap</span>
              </div>
            </div>
          </motion.div>

          {/* 03 Intelligence */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={REVEAL_TRANSITION}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
          >
            <div className="lg:col-span-5 space-y-3">
              <span className="text-xs font-medium text-zinc-400 tabular-nums">03 · Preparation</span>
              <h3 className="text-2xl font-medium text-zinc-50">Weather forecast & packing list</h3>
              <p className="text-sm sm:text-base text-zinc-400 leading-relaxed">
                Open-Meteo temperature and rain forecasts load alongside a persistent packing checklist tailored to your destination and trip length.
              </p>
              <div className="flex flex-wrap gap-2 pt-2 text-xs text-zinc-300">
                <span className="rounded-md bg-[#12161f] border border-white/[0.08] px-2.5 py-1">Open-Meteo data</span>
                <span className="rounded-md bg-[#12161f] border border-white/[0.08] px-2.5 py-1">Saved checklist</span>
                <span className="rounded-md bg-[#12161f] border border-white/[0.08] px-2.5 py-1">PDF export</span>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="rounded-2xl bg-[#12161f] border border-white/[0.08] p-5 space-y-4">
                <div className="grid grid-cols-3 gap-3 tabular-nums">
                  <div className="rounded-xl bg-[#0b0e14] border border-white/[0.06] p-3 text-center">
                    <span className="block text-xs text-zinc-400">Fri</span>
                    <Sun size={18} strokeWidth={1.5} className="text-zinc-200 mx-auto my-1.5" />
                    <span className="text-sm font-medium text-zinc-100">21° / 13°</span>
                  </div>
                  <div className="rounded-xl bg-[#0b0e14] border border-white/[0.06] p-3 text-center">
                    <span className="block text-xs text-zinc-400">Sat</span>
                    <CloudSun size={18} strokeWidth={1.5} className="text-teal-400 mx-auto my-1.5" />
                    <span className="text-sm font-medium text-zinc-100">19° / 12°</span>
                  </div>
                  <div className="rounded-xl bg-[#0b0e14] border border-white/[0.06] p-3 text-center">
                    <span className="block text-xs text-zinc-400">Sun</span>
                    <Sun size={18} strokeWidth={1.5} className="text-zinc-200 mx-auto my-1.5" />
                    <span className="text-sm font-medium text-zinc-100">22° / 14°</span>
                  </div>
                </div>

                <div className="rounded-xl bg-[#0b0e14] border border-white/[0.06] p-4">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-medium text-zinc-200">Packing essentials</span>
                    <span className="text-xs text-teal-400 tabular-nums">2 of 3 packed</span>
                  </div>
                  <div className="space-y-2 text-xs text-zinc-300">
                    <div className="flex items-center gap-2"><CheckCircle2 size={14} strokeWidth={1.5} className="text-teal-400" /> Walking sneakers</div>
                    <div className="flex items-center gap-2"><CheckCircle2 size={14} strokeWidth={1.5} className="text-teal-400" /> Type-A adapter & power bank</div>
                    <div className="flex items-center gap-2"><span className="w-3.5 h-3.5 rounded-full border border-zinc-600 inline-block" /> Lightweight rain shell</div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* 04 Companion */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={REVEAL_TRANSITION}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
          >
            <div className="lg:col-span-7 order-2 lg:order-1">
              <div className="rounded-2xl bg-[#12161f] border border-white/[0.08] p-5 space-y-3">
                <div className="flex items-center justify-between border-b border-white/[0.06] pb-3">
                  <span className="text-xs font-medium text-zinc-200">WanderBot</span>
                  <span className="text-xs text-teal-400">Online</span>
                </div>
                <div className="rounded-xl bg-[#0b0e14] border border-white/[0.06] p-3 text-xs text-zinc-200 ml-8">
                  Suggest a quiet sunset temple in Kyoto away from large tour groups.
                </div>
                <div className="rounded-xl bg-[#181d29] border border-white/[0.06] p-3 text-xs text-zinc-300 mr-6 leading-relaxed">
                  Visit Shōren-in Temple or Yoshida Hill around 5:15 PM for quiet garden views and soft lantern lighting.
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 order-1 lg:order-2 space-y-3">
              <span className="text-xs font-medium text-zinc-400 tabular-nums">04 · Concierge</span>
              <h3 className="text-2xl font-medium text-zinc-50">Conversational trip assistant</h3>
              <p className="text-sm sm:text-base text-zinc-400 leading-relaxed">
                Ask WanderBot for neighborhood dining tips, transit passes, or generate a full multi-day plan directly from chat.
              </p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Curated Master Itineraries */}
      <section className="max-w-6xl mx-auto px-6 py-16 border-t border-white/[0.06]">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-medium text-teal-400">Curated library</p>
            <h2 className="mt-2 text-2xl sm:text-3xl font-medium tracking-[-0.015em] text-zinc-50">
              Popular routes
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate('/explore')}
            className="inline-flex items-center gap-2 rounded-lg bg-[#12161f] border border-white/[0.08] hover:border-white/[0.18] px-4 py-2 text-sm font-medium text-zinc-200 transition-colors cursor-pointer"
          >
            <span>View all destinations</span>
            <ArrowRight size={14} strokeWidth={1.6} />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {CURATED_ITINERARIES.slice(0, 3).map((trip) => (
            <div
              key={trip.id}
              onClick={() => {
                sessionStorage.setItem(
                  'prefill_planner',
                  JSON.stringify({
                    destination: trip.destination,
                    budget: trip.budget || 'moderate',
                    travelStyle: trip.travel_style || 'balanced',
                    interests: trip.interests || ['Food & Dining', 'History & Culture'],
                  })
                );
                navigate(user ? '/plan' : '/login');
              }}
              className="rounded-2xl bg-[#12161f] border border-white/[0.08] hover:border-white/[0.18] overflow-hidden cursor-pointer flex flex-col justify-between transition-colors"
            >
              <div>
                <div className="relative h-48">
                  <img src={trip.cover_image} alt={trip.destination} className="w-full h-full object-cover" loading="lazy" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#12161f] via-transparent to-transparent" />
                  <span className="absolute top-3 left-3 rounded-md bg-[#0b0e14]/80 border border-white/[0.1] px-2.5 py-1 text-xs font-medium text-zinc-200">
                    {trip.category}
                  </span>
                  <span className="absolute top-3 right-3 rounded-md bg-[#0b0e14]/80 border border-white/[0.1] px-2.5 py-1 text-xs text-zinc-200 inline-flex items-center gap-1 tabular-nums">
                    <Clock size={12} strokeWidth={1.5} /> {trip.duration}
                  </span>
                </div>
                <div className="p-5">
                  <div className="flex items-center gap-1.5 text-xs font-medium text-teal-400 mb-1">
                    <MapPin size={13} strokeWidth={1.5} />
                    <span>{trip.destination}</span>
                  </div>
                  <h4 className="text-lg font-medium text-zinc-50">{trip.title}</h4>
                  <p className="mt-2 text-xs text-zinc-400 line-clamp-3 leading-relaxed">{trip.summary}</p>
                </div>
              </div>

              <div className="px-5 py-4 border-t border-white/[0.06] flex items-center justify-between tabular-nums">
                <div>
                  <span className="block text-[11px] text-zinc-500">Est. total</span>
                  <span className="text-sm font-medium text-zinc-100">{trip.estimated_total_cost}</span>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-zinc-300">
                  Open plan <ArrowRight size={13} strokeWidth={1.5} />
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Final CTA */}
      <section className="max-w-4xl mx-auto px-6 py-16 pb-24">
        <div className="rounded-2xl bg-[#12161f] border border-white/[0.08] p-8 sm:p-12 text-center">
          <h2 className="text-2xl sm:text-3xl font-medium text-zinc-50">
            Start building your itinerary
          </h2>
          <p className="mt-3 text-zinc-400 max-w-xl mx-auto text-sm sm:text-base">
            Create day-by-day schedules, route maps, weather forecasts, and packing lists for trips from 2 days to 90 days.
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                if (!user) loginAsGuest();
                navigate('/plan');
              }}
              className="inline-flex items-center gap-2 rounded-lg bg-zinc-100 hover:bg-white text-zinc-950 font-medium px-5 py-2.5 text-sm transition-colors cursor-pointer border-0"
            >
              <span>Open planner</span>
              <ArrowRight size={15} strokeWidth={1.75} />
            </button>
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="inline-flex items-center gap-2 rounded-lg bg-transparent hover:bg-white/[0.05] border border-white/[0.12] text-zinc-200 font-medium px-5 py-2.5 text-sm transition-colors cursor-pointer"
            >
              <span>Sign in</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
