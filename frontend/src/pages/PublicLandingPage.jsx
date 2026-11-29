import React, { useState, useEffect, useRef } from 'react';
import { motion, useScroll, useTransform, useSpring } from 'framer-motion';
import { useRouter } from '../services/router';
import { useAuth } from '../context/AuthContext';
import { CURATED_ITINERARIES } from './ExplorePage';
import {
  Sparkles,
  MapPin,
  Calendar,
  ArrowRight,
  Compass,
  CheckCircle2,
  Clock,
  DollarSign,
  Users,
  Globe2,
  Bot,
  Navigation,
  Sun,
  CloudSun,
  User,
  ChevronDown,
  Utensils,
  Camera,
} from 'lucide-react';

const TIMELINE_DAYS = [
  {
    day: '01',
    date: 'Day 1 • Arrival & Old Town',
    destination: 'Kyoto, Japan — Higashiyama & Gion',
    image: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=900&q=80',
    weather: '21°C Sunny',
    estCost: '$85 / day',
    stops: [
      { time: 'Morning', title: 'Fushimi Inari Vermilion Gates', tip: 'Arrive by 7:30 AM for quiet trails' },
      { time: 'Afternoon', title: 'Kiyomizu-dera Wooden Terrace', tip: 'Panoramic cedar valley overlook' },
      { time: 'Evening', title: 'Lantern Walk & Ramen in Gion', tip: 'Try handmade duck broth ramen' },
    ],
  },
  {
    day: '02',
    date: 'Day 2 • Bamboo Groves & Zen Gardens',
    destination: 'Arashiyama & Golden Pavilion',
    image: 'https://images.unsplash.com/photo-1545569341-9eb8b30979d9?auto=format&fit=crop&w=900&q=80',
    weather: '19°C Clear',
    estCost: '$95 / day',
    stops: [
      { time: 'Morning', title: 'Arashiyama Bamboo Forest Walk', tip: 'Rent e-bikes near Saga-Arashiyama' },
      { time: 'Afternoon', title: 'Kinkaku-ji Golden Pavilion', tip: 'Best reflections before 3:00 PM' },
      { time: 'Evening', title: 'Matcha Tasting & Katsura Riverfront', tip: 'Sunset stroll across Togetsukyo Bridge' },
    ],
  },
  {
    day: '03',
    date: 'Day 3 • Coastal Cliffs & Sunset',
    destination: 'Amalfi Coast, Italy — Positano & Ravello',
    image: 'https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=900&q=80',
    weather: '24°C Coastal Breeze',
    estCost: '$180 / day',
    stops: [
      { time: 'Morning', title: 'Path of the Gods Cliffside Hike', tip: 'Bring water and wear trail shoes' },
      { time: 'Afternoon', title: 'Ravello Villa Cimbrone Gardens', tip: 'Terrace of Infinity ocean views' },
      { time: 'Evening', title: 'Lemon Grove Aperitivo & Seafood', tip: 'Book cliffside seating at sunset' },
    ],
  },
  {
    day: '04',
    date: 'Day 4 • Glaciers & Aurora Chase',
    destination: 'Reykjavik & South Coast, Iceland',
    image: 'https://images.unsplash.com/photo-1504829857797-ddff29c27927?auto=format&fit=crop&w=900&q=80',
    weather: '6°C Crisp',
    estCost: '$210 / day',
    stops: [
      { time: 'Morning', title: 'Skógafoss & Seljalandsfoss Waterfalls', tip: 'Pack a waterproof outer shell' },
      { time: 'Afternoon', title: 'Reynisfjara Black Sand Beach', tip: 'Observe safe wave distances' },
      { time: 'Evening', title: 'Geothermal Lagoon & Northern Lights', tip: 'Clear sky forecast alert active' },
    ],
  },
];

export default function PublicLandingPage() {
  const { navigate } = useRouter();
  const { user, loginAsGuest } = useAuth();

  // Redirect signed-in non-guest users straight to planner
  useEffect(() => {
    if (user && !user.isGuest) {
      navigate('/plan');
    }
  }, [user, navigate]);

  // Overall page scroll progress bar
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001,
  });

  // Hero subtle parallax
  const heroRef = useRef(null);
  const { scrollYProgress: heroProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroY = useTransform(heroProgress, [0, 1], ['0%', '20%']);
  const heroOpacity = useTransform(heroProgress, [0, 0.85], [1, 0]);

  // Glassmorphic Hero Trip Search Bar state (Destination, Dates, Budget, Travelers)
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

  const scrollToTimeline = () => {
    const el = document.getElementById('itinerary-timeline');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="relative min-h-screen bg-[#090d16] text-slate-100 overflow-x-clip selection:bg-cyan-500/30 selection:text-white">
      {/* Top Fixed Scroll Progress Indicator */}
      <motion.div
        className="fixed top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-500 origin-left z-[60]"
        style={{ scaleX }}
      />

      {/* Ambient Cyan & Indigo Glowing Gradient Orbs behind Frosted Glass */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute -top-32 -left-24 w-[520px] h-[520px] rounded-full bg-cyan-500/20 blur-[130px]" />
        <div className="absolute top-[18%] -right-28 w-[560px] h-[560px] rounded-full bg-indigo-500/20 blur-[140px]" />
        <div className="absolute top-[55%] left-[10%] w-[460px] h-[460px] rounded-full bg-cyan-400/12 blur-[140px]" />
        <div className="absolute -bottom-32 right-[15%] w-[520px] h-[520px] rounded-full bg-indigo-600/20 blur-[150px]" />
      </div>

      {/* (1) Sticky Floating Pill-Shaped Glass Navigation Bar */}
      <div className="sticky top-4 z-50 px-4 pt-3">
        <nav className="mx-auto max-w-4xl rounded-full bg-white/10 backdrop-blur-xl border border-white/15 px-4 sm:px-6 py-2.5 shadow-[0_12px_40px_rgba(0,0,0,0.45)] flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="flex items-center gap-2.5 text-white font-extrabold text-base sm:text-lg tracking-tight cursor-pointer bg-transparent border-0"
          >
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-cyan-400 to-indigo-500 flex items-center justify-center shadow-lg shadow-cyan-500/25">
              <Compass size={17} className="text-white" />
            </div>
            <span>
              WanderPlan<span className="text-cyan-400">.</span>
            </span>
          </button>

          <div className="hidden md:flex items-center gap-1.5">
            <button
              type="button"
              onClick={scrollToTimeline}
              className="px-3.5 py-1.5 rounded-full text-sm font-semibold text-slate-200 hover:text-white hover:bg-white/10 transition cursor-pointer bg-transparent border-0"
            >
              Timeline
            </button>
            <button
              type="button"
              onClick={() => {
                const el = document.getElementById('engine-features');
                if (el) el.scrollIntoView({ behavior: 'smooth' });
              }}
              className="px-3.5 py-1.5 rounded-full text-sm font-semibold text-slate-200 hover:text-white hover:bg-white/10 transition cursor-pointer bg-transparent border-0"
            >
              Features
            </button>
            <button
              type="button"
              onClick={() => navigate('/explore')}
              className="px-3.5 py-1.5 rounded-full text-sm font-semibold text-slate-200 hover:text-white hover:bg-white/10 transition cursor-pointer bg-transparent border-0"
            >
              Explore Library
            </button>
            <button
              type="button"
              onClick={() => navigate('/plan')}
              className="px-3.5 py-1.5 rounded-full text-sm font-semibold text-slate-200 hover:text-white hover:bg-white/10 transition cursor-pointer bg-transparent border-0"
            >
              AI Planner
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-cyan-400 to-indigo-500 hover:from-cyan-300 hover:to-indigo-400 text-slate-950 font-bold text-xs sm:text-sm px-4 py-2 shadow-lg shadow-cyan-500/20 transition cursor-pointer border-0"
            >
              <span>Sign In</span>
              <ArrowRight size={14} />
            </button>
          </div>
        </nav>
      </div>

      {/* (2) Hero Section + Glassmorphic Trip Search Bar (Destination, Dates, Budget, Travelers) */}
      <section ref={heroRef} className="relative z-10 max-w-6xl mx-auto px-4 pt-8 pb-16 sm:pt-12 sm:pb-24">
        <motion.div style={{ y: heroY, opacity: heroOpacity }} className="text-center flex flex-col items-center">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 rounded-full bg-white/10 backdrop-blur-xl border border-white/15 px-4 py-1.5 text-xs sm:text-sm font-semibold text-cyan-300 mb-5 shadow-lg"
          >
            <Sparkles size={14} className="text-cyan-400" />
            <span>Next-Generation AI Travel Architect</span>
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            <span className="text-slate-300 font-normal">v2.5 Live</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.08 }}
            className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-white leading-[1.08] max-w-4xl"
          >
            Smarter Itineraries.
            <br />
            <span className="bg-gradient-to-r from-cyan-300 via-sky-400 to-indigo-400 bg-clip-text text-transparent">
              Zero Effort. Infinite Wonder.
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.16 }}
            className="mt-4 text-base sm:text-lg text-slate-300 max-w-2xl leading-relaxed"
          >
            Craft day-by-day travel journeys in seconds with real GPS route maps, live Open-Meteo weather forecasts, smart packing checklists, and multi-month itinerary planning.
          </motion.p>

          {/* Glassmorphic Trip Search Bar: Destination, Dates, Budget, Travelers */}
          <motion.form
            initial={{ opacity: 0, y: 26 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.24 }}
            onSubmit={handleHeroSearchSubmit}
            className="mt-8 w-full max-w-5xl rounded-3xl bg-white/10 backdrop-blur-xl border border-white/15 p-3 sm:p-4 shadow-[0_24px_60px_rgba(0,0,0,0.5)]"
          >
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
              {/* Destination */}
              <div className="md:col-span-3 flex items-center gap-3 rounded-2xl bg-slate-950/50 border border-white/10 px-3.5 py-2.5 text-left">
                <MapPin size={18} className="text-cyan-400 shrink-0" />
                <div className="w-full min-w-0">
                  <label htmlFor="hero-dest" className="block text-[11px] uppercase tracking-wider font-bold text-slate-400">
                    Destination
                  </label>
                  <input
                    id="hero-dest"
                    type="text"
                    placeholder="Kyoto, Amalfi, Paris..."
                    value={destination}
                    onChange={(e) => setDestination(e.target.value)}
                    className="w-full bg-transparent text-sm font-semibold text-white placeholder:text-slate-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Dates */}
              <div className="md:col-span-4 flex items-center gap-2.5 rounded-2xl bg-slate-950/50 border border-white/10 px-3.5 py-2.5 text-left">
                <Calendar size={18} className="text-indigo-400 shrink-0" />
                <div className="w-full min-w-0">
                  <span className="block text-[11px] uppercase tracking-wider font-bold text-slate-400">
                    Dates
                  </span>
                  <div className="flex items-center gap-1.5 text-xs text-white font-semibold">
                    <input
                      aria-label="Start date"
                      type="date"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      className="bg-transparent text-white text-xs font-semibold focus:outline-none min-w-0 flex-1"
                    />
                    <span className="text-slate-500 shrink-0">→</span>
                    <input
                      aria-label="End date"
                      type="date"
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                      className="bg-transparent text-white text-xs font-semibold focus:outline-none min-w-0 flex-1 pr-1"
                    />
                  </div>
                </div>
              </div>

              {/* Budget */}
              <div className="md:col-span-2 flex items-center gap-2.5 rounded-2xl bg-slate-950/50 border border-white/10 px-3.5 py-2.5 text-left">
                <DollarSign size={18} className="text-emerald-400 shrink-0" />
                <div className="w-full min-w-0">
                  <label htmlFor="hero-budget" className="block text-[11px] uppercase tracking-wider font-bold text-slate-400">
                    Budget
                  </label>
                  <select
                    id="hero-budget"
                    value={budget}
                    onChange={(e) => setBudget(e.target.value)}
                    className="w-full bg-transparent text-sm font-semibold text-white focus:outline-none cursor-pointer [&>option]:bg-slate-900"
                  >
                    <option value="budget">Budget</option>
                    <option value="moderate">Moderate</option>
                    <option value="luxury">Luxury</option>
                  </select>
                </div>
              </div>

              {/* Travelers */}
              <div className="md:col-span-2 flex items-center gap-2.5 rounded-2xl bg-slate-950/50 border border-white/10 px-3.5 py-2.5 text-left">
                <Users size={18} className="text-sky-400 shrink-0" />
                <div className="w-full min-w-0">
                  <label htmlFor="hero-travelers" className="block text-[11px] uppercase tracking-wider font-bold text-slate-400">
                    Travelers
                  </label>
                  <select
                    id="hero-travelers"
                    value={travelers}
                    onChange={(e) => setTravelers(e.target.value)}
                    className="w-full bg-transparent text-sm font-semibold text-white focus:outline-none cursor-pointer [&>option]:bg-slate-900"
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
                  className="w-full h-full min-h-[50px] rounded-2xl bg-gradient-to-r from-cyan-400 to-indigo-500 hover:from-cyan-300 hover:to-indigo-400 text-slate-950 font-extrabold text-sm px-4 py-3 flex items-center justify-center gap-1.5 shadow-lg shadow-cyan-500/25 transition cursor-pointer border-0"
                  title="Start Planning"
                >
                  <span className="md:hidden">Start Planning</span>
                  <ArrowRight size={18} />
                </button>
              </div>
            </div>
          </motion.form>

          {/* Hero Trust Metrics */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.7, delay: 0.35 }}
            className="mt-8 flex flex-wrap items-center justify-center gap-4 sm:gap-7 text-xs sm:text-sm text-slate-300"
          >
            <div className="flex items-center gap-1.5">
              <CheckCircle2 size={15} className="text-emerald-400" />
              <span>100% Free Forever</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Navigation size={15} className="text-cyan-400" />
              <span>Interactive Leaflet GPS</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Sun size={15} className="text-amber-400" />
              <span>Live Open-Meteo Data</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Bot size={15} className="text-indigo-400" />
              <span>WanderBot AI Concierge</span>
            </div>
          </motion.div>

          <button
            type="button"
            onClick={scrollToTimeline}
            className="mt-7 inline-flex flex-col items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-cyan-300 transition cursor-pointer bg-transparent border-0"
          >
            <span>Scroll to explore day-by-day timeline</span>
            <ChevronDown size={18} className="animate-bounce text-cyan-400" />
          </button>
        </motion.div>
      </section>

      {/* (3) Vertical Day-by-Day Itinerary Timeline with Scroll-Triggered Reveal (whileInView) */}
      <section id="itinerary-timeline" className="relative z-10 max-w-5xl mx-auto px-4 py-16 sm:py-24">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 backdrop-blur-xl border border-white/15 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-cyan-300">
            <Clock size={13} /> Live Scroll Reveal
          </span>
          <h2 className="mt-4 text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
            Vertical Day-by-Day Itinerary Timeline
          </h2>
          <p className="mt-3 text-slate-300 max-w-2xl mx-auto text-sm sm:text-base">
            Every generated day unfolds in a structured morning-to-evening cadence with real coordinates, weather forecasts, and local insider tips.
          </p>
        </motion.div>

        <div className="relative pl-6 sm:pl-12">
          {/* Glowing Vertical Timeline Spine */}
          <div className="absolute left-3 sm:left-6 top-2 bottom-4 w-[2px] bg-gradient-to-b from-cyan-400 via-indigo-500 to-purple-500/20" />

          <div className="space-y-10">
            {TIMELINE_DAYS.map((item, idx) => (
              <motion.div
                key={item.day}
                initial={{ opacity: 0, y: 48 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.65, ease: 'easeOut', delay: idx * 0.05 }}
                className="relative"
              >
                {/* Timeline Day Node */}
                <div className="absolute -left-[25px] sm:-left-[37px] top-6 w-8 h-8 rounded-full bg-[#090d16] border-2 border-cyan-400 shadow-[0_0_20px_rgba(34,211,238,0.6)] flex items-center justify-center text-[11px] font-extrabold text-cyan-300">
                  {item.day}
                </div>

                {/* Frosted Glass Destination Card */}
                <div className="rounded-3xl bg-white/10 backdrop-blur-xl border border-white/15 overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.45)] hover:border-cyan-400/40 transition-colors">
                  <div className="grid grid-cols-1 md:grid-cols-12">
                    {/* Destination Photo */}
                    <div className="md:col-span-5 relative h-56 md:h-[320px]">
                      <img
                        src={item.image}
                        alt={item.destination}
                        className="w-full h-full object-cover"
                        loading="lazy"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#090d16]/90 via-[#090d16]/25 to-transparent" />
                      <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 backdrop-blur-md border border-white/20 px-3 py-1 text-xs font-semibold text-white">
                          <CloudSun size={13} className="text-amber-300" />
                          {item.weather}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 backdrop-blur-md border border-emerald-400/30 px-3 py-1 text-xs font-bold text-emerald-300">
                          {item.estCost}
                        </span>
                      </div>
                    </div>

                    {/* Timeline Day Stops */}
                    <div className="md:col-span-7 p-6 sm:p-7 flex flex-col justify-between">
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                          <span className="text-xs font-bold uppercase tracking-wider text-cyan-300">
                            {item.date}
                          </span>
                          <span className="text-xs text-slate-400 flex items-center gap-1">
                            <Camera size={12} /> 3 Curated Stops
                          </span>
                        </div>
                        <h3 className="text-xl sm:text-2xl font-extrabold text-white mb-4">
                          {item.destination}
                        </h3>

                        <div className="space-y-3">
                          {item.stops.map((stop, sIdx) => (
                            <div
                              key={sIdx}
                              className="flex items-start gap-3 rounded-2xl bg-slate-950/45 border border-white/10 p-3"
                            >
                              <span className="shrink-0 rounded-lg bg-indigo-500/20 border border-indigo-400/30 px-2 py-0.5 text-[11px] font-bold text-indigo-300">
                                {stop.time}
                              </span>
                              <div className="min-w-0">
                                <p className="text-sm font-bold text-white leading-snug">{stop.title}</p>
                                <p className="text-xs text-slate-400 mt-0.5">{stop.tip}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="mt-5 pt-4 border-t border-white/10 flex items-center justify-between">
                        <span className="text-xs text-slate-400 flex items-center gap-1.5">
                          <Utensils size={13} className="text-cyan-400" />
                          Includes local dining & transit tips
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
                          className="inline-flex items-center gap-1.5 text-xs font-bold text-cyan-300 hover:text-white transition cursor-pointer bg-transparent border-0"
                        >
                          <span>Customize Plan</span>
                          <ArrowRight size={14} />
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

      {/* (4) Scroll-Triggered 4-Pillar Website Feature Showcase */}
      <section id="engine-features" className="relative z-10 max-w-6xl mx-auto px-4 py-16 sm:py-24">
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 backdrop-blur-xl border border-white/15 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-indigo-300">
            <Sparkles size={13} /> Interactive Engine
          </span>
          <h2 className="mt-4 text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
            Everything You Need To Wander Smarter
          </h2>
          <p className="mt-3 text-slate-300 max-w-2xl mx-auto text-sm sm:text-base">
            Explore the four intelligent pillars powering WanderPlan as you scroll.
          </p>
        </motion.div>

        <div className="space-y-20">
          {/* Pillar 01: AI Itinerary Architect */}
          <motion.div
            initial={{ opacity: 0, y: 44 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.65, ease: 'easeOut' }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
          >
            <div className="lg:col-span-5 space-y-4">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-cyan-500/15 border border-cyan-400/30 px-3 py-1 text-xs font-bold text-cyan-300">
                <Sparkles size={13} /> Step 01 / Generation
              </span>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-white">
                AI Daily Itinerary Architect
              </h3>
              <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
                Generate balanced morning, afternoon, and evening schedules for 2 days or 2 months—complete with realistic ticket costs, dining tips, and optional dietary & mobility customization.
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                <span className="rounded-full bg-white/10 border border-white/15 px-3 py-1 text-xs font-semibold text-slate-200">✨ Up to 90-Day Trips</span>
                <span className="rounded-full bg-white/10 border border-white/15 px-3 py-1 text-xs font-semibold text-slate-200">🥗 Dietary & Mobility</span>
                <span className="rounded-full bg-white/10 border border-white/15 px-3 py-1 text-xs font-semibold text-slate-200">💱 Multi-Currency</span>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="rounded-3xl bg-white/10 backdrop-blur-xl border border-white/15 p-5 sm:p-6 shadow-[0_24px_60px_rgba(0,0,0,0.45)]">
                <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-4">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                    <span className="text-xs font-bold uppercase tracking-wider text-cyan-300">Kyoto, Japan • Day 1 Preview</span>
                  </div>
                  <span className="text-xs font-semibold text-slate-400">Balanced Pace</span>
                </div>
                <div className="space-y-3">
                  <div className="flex items-center justify-between rounded-2xl bg-slate-950/50 border border-white/10 p-3.5">
                    <div>
                      <span className="text-[11px] font-bold text-cyan-400 uppercase">08:00 AM • Morning</span>
                      <p className="text-sm font-bold text-white">Fushimi Inari-taisha Hike</p>
                    </div>
                    <span className="rounded-full bg-emerald-500/20 border border-emerald-400/30 px-2.5 py-0.5 text-xs font-bold text-emerald-300">Free</span>
                  </div>
                  <div className="flex items-center justify-between rounded-2xl bg-slate-950/50 border border-white/10 p-3.5">
                    <div>
                      <span className="text-[11px] font-bold text-indigo-400 uppercase">01:30 PM • Afternoon</span>
                      <p className="text-sm font-bold text-white">Nishiki Market Street Food & Matcha</p>
                    </div>
                    <span className="rounded-full bg-white/10 border border-white/15 px-2.5 py-0.5 text-xs font-bold text-white">$18</span>
                  </div>
                  <div className="flex items-center justify-between rounded-2xl bg-slate-950/50 border border-white/10 p-3.5">
                    <div>
                      <span className="text-[11px] font-bold text-purple-400 uppercase">06:30 PM • Evening</span>
                      <p className="text-sm font-bold text-white">Pontocho Alley Riverside Izakaya</p>
                    </div>
                    <span className="rounded-full bg-white/10 border border-white/15 px-2.5 py-0.5 text-xs font-bold text-white">$32</span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Pillar 02: Interactive Leaflet GPS Map */}
          <motion.div
            initial={{ opacity: 0, y: 44 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.65, ease: 'easeOut' }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
          >
            <div className="lg:col-span-7 order-2 lg:order-1">
              <div className="rounded-3xl bg-white/10 backdrop-blur-xl border border-white/15 p-5 sm:p-6 shadow-[0_24px_60px_rgba(0,0,0,0.45)] relative overflow-hidden">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-bold uppercase tracking-wider text-cyan-300 flex items-center gap-1.5">
                    <Navigation size={13} /> Leaflet OpenStreetMap Route
                  </span>
                  <span className="rounded-full bg-cyan-500/20 border border-cyan-400/30 px-2.5 py-0.5 text-[11px] font-bold text-cyan-300">
                    3 Numbered Pins
                  </span>
                </div>
                <div className="relative h-56 rounded-2xl bg-[#070b14] border border-white/10 overflow-hidden flex items-center justify-center">
                  {/* Subtle grid lines simulating map tiles */}
                  <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'linear-gradient(to right, rgba(56,189,248,0.2) 1px, transparent 1px), linear-gradient(to bottom, rgba(56,189,248,0.2) 1px, transparent 1px)', backgroundSize: '36px 36px' }} />
                  <svg viewBox="0 0 400 180" className="w-full h-full relative z-10">
                    <path d="M 65 130 Q 155 40 215 95 T 335 55" fill="none" stroke="#38bdf8" strokeWidth="3" strokeDasharray="7 6" />
                    <g transform="translate(65, 130)">
                      <circle r="13" fill="#0ea5e9" stroke="#ffffff" strokeWidth="2.5" />
                      <text textAnchor="middle" dy="4" fill="#ffffff" fontSize="11" fontWeight="bold">1</text>
                    </g>
                    <g transform="translate(215, 95)">
                      <circle r="13" fill="#6366f1" stroke="#ffffff" strokeWidth="2.5" />
                      <text textAnchor="middle" dy="4" fill="#ffffff" fontSize="11" fontWeight="bold">2</text>
                    </g>
                    <g transform="translate(335, 55)">
                      <circle r="13" fill="#10b981" stroke="#ffffff" strokeWidth="2.5" />
                      <text textAnchor="middle" dy="4" fill="#ffffff" fontSize="11" fontWeight="bold">3</text>
                    </g>
                  </svg>
                  <div className="absolute bottom-3 left-3 right-3 flex flex-wrap gap-2 justify-between z-20">
                    <span className="rounded-xl bg-slate-950/80 backdrop-blur-md border border-white/15 px-3 py-1 text-[11px] font-semibold text-white">1. Fushimi Inari</span>
                    <span className="rounded-xl bg-slate-950/80 backdrop-blur-md border border-white/15 px-3 py-1 text-[11px] font-semibold text-white">2. Kiyomizu-dera</span>
                    <span className="rounded-xl bg-slate-950/80 backdrop-blur-md border border-white/15 px-3 py-1 text-[11px] font-semibold text-white">3. Gion District</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 order-1 lg:order-2 space-y-4">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/15 border border-indigo-400/30 px-3 py-1 text-xs font-bold text-indigo-300">
                <Navigation size={13} /> Step 02 / Navigation
              </span>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-white">
                Interactive GPS Route Mapping
              </h3>
              <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
                Every stop is plotted with real coordinates on an interactive Leaflet & OpenStreetMap canvas. Drag-and-drop to reorder stops or swap activities with one click, and the route updates instantly.
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                <span className="rounded-full bg-white/10 border border-white/15 px-3 py-1 text-xs font-semibold text-slate-200">📍 Real Coordinates</span>
                <span className="rounded-full bg-white/10 border border-white/15 px-3 py-1 text-xs font-semibold text-slate-200">🔄 Drag & Reorder</span>
                <span className="rounded-full bg-white/10 border border-white/15 px-3 py-1 text-xs font-semibold text-slate-200">⚡ AI Swap Stop</span>
              </div>
            </div>
          </motion.div>

          {/* Pillar 03: Live Open-Meteo Weather & Smart Packing */}
          <motion.div
            initial={{ opacity: 0, y: 44 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.65, ease: 'easeOut' }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
          >
            <div className="lg:col-span-5 space-y-4">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 border border-amber-400/30 px-3 py-1 text-xs font-bold text-amber-300">
                <Sun size={13} /> Step 03 / Intelligence
              </span>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-white">
                Live Weather & Smart Packing
              </h3>
              <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
                Real-time Open-Meteo temperature and rain forecasts sync directly with your trip dates, paired with an interactive packing checklist that remembers every checked item.
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                <span className="rounded-full bg-white/10 border border-white/15 px-3 py-1 text-xs font-semibold text-slate-200">⛅ Live Open-Meteo</span>
                <span className="rounded-full bg-white/10 border border-white/15 px-3 py-1 text-xs font-semibold text-slate-200">🎒 Persistent Checklist</span>
                <span className="rounded-full bg-white/10 border border-white/15 px-3 py-1 text-xs font-semibold text-slate-200">📄 PDF Export</span>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="rounded-3xl bg-white/10 backdrop-blur-xl border border-white/15 p-5 sm:p-6 shadow-[0_24px_60px_rgba(0,0,0,0.45)] space-y-4">
                <div className="grid grid-cols-3 gap-3">
                  <div className="rounded-2xl bg-slate-950/50 border border-white/10 p-3 text-center">
                    <span className="block text-xs font-bold text-slate-400">Fri</span>
                    <Sun size={20} className="text-amber-400 mx-auto my-1.5" />
                    <span className="text-sm font-extrabold text-white">21° / 13°</span>
                  </div>
                  <div className="rounded-2xl bg-slate-950/50 border border-white/10 p-3 text-center">
                    <span className="block text-xs font-bold text-slate-400">Sat</span>
                    <CloudSun size={20} className="text-cyan-400 mx-auto my-1.5" />
                    <span className="text-sm font-extrabold text-white">19° / 12°</span>
                  </div>
                  <div className="rounded-2xl bg-slate-950/50 border border-white/10 p-3 text-center">
                    <span className="block text-xs font-bold text-slate-400">Sun</span>
                    <Sun size={20} className="text-amber-400 mx-auto my-1.5" />
                    <span className="text-sm font-extrabold text-white">22° / 14°</span>
                  </div>
                </div>

                <div className="rounded-2xl bg-slate-950/50 border border-white/10 p-4">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-bold text-white">AI Packing Essentials</span>
                    <span className="rounded-full bg-emerald-500/20 border border-emerald-400/30 px-2.5 py-0.5 text-[11px] font-bold text-emerald-300">2/3 Packed</span>
                  </div>
                  <div className="space-y-2 text-xs text-slate-300">
                    <div className="flex items-center gap-2"><CheckCircle2 size={14} className="text-emerald-400" /> Comfortable walking sneakers</div>
                    <div className="flex items-center gap-2"><CheckCircle2 size={14} className="text-emerald-400" /> Type-A adapter & power bank</div>
                    <div className="flex items-center gap-2"><span className="w-3.5 h-3.5 rounded-full border border-slate-500 inline-block" /> Lightweight rain shell</div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Pillar 04: WanderBot AI Companion */}
          <motion.div
            initial={{ opacity: 0, y: 44 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.65, ease: 'easeOut' }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
          >
            <div className="lg:col-span-7 order-2 lg:order-1">
              <div className="rounded-3xl bg-white/10 backdrop-blur-xl border border-white/15 p-5 sm:p-6 shadow-[0_24px_60px_rgba(0,0,0,0.45)] space-y-3">
                <div className="flex items-center gap-2.5 border-b border-white/10 pb-3">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-cyan-400 to-indigo-500 flex items-center justify-center">
                    <Bot size={16} className="text-white" />
                  </div>
                  <div>
                    <p className="text-xs font-extrabold text-white">WanderBot Concierge</p>
                    <p className="text-[11px] text-emerald-400">Online • Instant AI Scout</p>
                  </div>
                </div>
                <div className="rounded-2xl bg-indigo-500/20 border border-indigo-400/30 p-3 text-xs text-white ml-8">
                  “Suggest a quiet sunset temple in Kyoto away from big tour crowds.”
                </div>
                <div className="rounded-2xl bg-slate-950/60 border border-white/10 p-3 text-xs text-slate-200 mr-6 leading-relaxed">
                  Try <strong className="text-cyan-300">Shōren-in Temple</strong> or <strong className="text-cyan-300">Yoshida Hill</strong> at 5:15 PM — serene garden views with soft lantern lighting and almost no crowds.
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 order-1 lg:order-2 space-y-4">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-purple-500/15 border border-purple-400/30 px-3 py-1 text-xs font-bold text-purple-300">
                <Bot size={13} /> Step 04 / Companion
              </span>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-white">
                Ask WanderBot AI Concierge
              </h3>
              <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
                Chat naturally anytime with WanderBot to discover hidden gems, local transit hacks, or build an entire custom itinerary right inside the floating assistant.
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                <span className="rounded-full bg-white/10 border border-white/15 px-3 py-1 text-xs font-semibold text-slate-200">💬 24/7 Local Scout</span>
                <span className="rounded-full bg-white/10 border border-white/15 px-3 py-1 text-xs font-semibold text-slate-200">⚡ Instant Itinerary JSON</span>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Real-World Travel Scenarios (Solo, Couple, Small Group) */}
      <section className="relative z-10 max-w-6xl mx-auto px-4 py-16">
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55 }}
          className="text-center mb-12"
        >
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 backdrop-blur-xl border border-white/15 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-cyan-300">
            <Users size={13} /> Built for Every Traveler
          </span>
          <h2 className="mt-3 text-3xl sm:text-4xl font-extrabold text-white">
            Personalized for Solo, Couple &amp; Group Trips
          </h2>
          <p className="mt-3 text-slate-300 max-w-2xl mx-auto text-sm sm:text-base">
            From quick weekend getaways to coordinated multi-day group holidays, launch any scenario directly in the AI trip builder.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              badge: 'Scenario 1 • Solo Traveler',
              title: 'Weekend Getaway',
              desc: 'Short weekend trip with balanced pacing, nearby attractions, optimized walking routes, and affordable local dining spots.',
              highlights: ['2–3 Day Balanced Route', 'Budget-Friendly Dining', 'Zero Research Overhead'],
              accent: 'from-cyan-400/20 to-blue-500/20 border-cyan-400/30 text-cyan-300',
              prefill: {
                destination: 'Tokyo, Japan',
                budget: 'budget',
                travelStyle: 'balanced',
                travelerType: 'solo',
                groupSize: 1,
                interests: ['Food & Dining', 'History & Culture', 'Local Hidden Gems'],
              },
            },
            {
              badge: 'Scenario 2 • Couple',
              title: 'Personalized Vacation',
              desc: 'Romantic getaway with relaxed pacing, scenic viewpoints, premium stays, curated restaurants, and instant day regeneration.',
              highlights: ['Relaxed Scenic Pacing', 'Curated Stays & Dining', 'Regenerate Days & Track Costs'],
              accent: 'from-purple-400/20 to-pink-500/20 border-purple-400/30 text-purple-300',
              prefill: {
                destination: 'Amalfi Coast, Italy',
                budget: 'luxury',
                travelStyle: 'relaxed',
                travelerType: 'couple',
                groupSize: 2,
                interests: ['Beaches & Relaxation', 'Food & Dining', 'Photography'],
              },
            },
            {
              badge: 'Scenario 3 • Small Group',
              title: 'Multi-Day Group Trip',
              desc: 'Coordinate schedules, group size, shared budgets, and combined adventure + culture interests with centralized logistics.',
              highlights: ['Custom Group Size (3–25)', 'Combined Group Preferences', 'Shareable Link & Logistics'],
              accent: 'from-emerald-400/20 to-teal-500/20 border-emerald-400/30 text-emerald-300',
              prefill: {
                destination: 'Bali, Indonesia',
                budget: 'moderate',
                travelStyle: 'balanced',
                travelerType: 'group',
                groupSize: 4,
                interests: ['Adventure & Sports', 'History & Culture', 'Beaches & Relaxation'],
              },
            },
          ].map((scenario, idx) => (
            <motion.div
              key={scenario.title}
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, delay: idx * 0.08 }}
              className="rounded-3xl bg-white/10 backdrop-blur-xl border border-white/15 p-6 flex flex-col justify-between shadow-2xl hover:border-cyan-400/40 transition-colors"
            >
              <div>
                <span className={`inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r ${scenario.accent} border px-3 py-1 text-xs font-bold mb-4`}>
                  {scenario.badge}
                </span>
                <h3 className="text-xl font-extrabold text-white mb-2">{scenario.title}</h3>
                <p className="text-sm text-slate-300 leading-relaxed mb-4">{scenario.desc}</p>
                <ul className="space-y-2 mb-6">
                  {scenario.highlights.map((h) => (
                    <li key={h} className="flex items-center gap-2 text-xs text-slate-200 font-medium">
                      <CheckCircle2 size={14} className="text-emerald-400 shrink-0" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <button
                type="button"
                onClick={() => {
                  const today = new Date();
                  const start = new Date(today.getTime() + 7 * 86400000);
                  const daysCount = scenario.prefill.travelerType === 'solo' ? 2 : 4;
                  const end = new Date(start.getTime() + daysCount * 86400000);
                  sessionStorage.setItem(
                    'prefill_planner',
                    JSON.stringify({
                      ...scenario.prefill,
                      startDate: start.toISOString().split('T')[0],
                      endDate: end.toISOString().split('T')[0],
                    })
                  );
                  if (!user) loginAsGuest();
                  navigate('/plan');
                }}
                className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/15 text-white font-bold py-2.5 px-4 text-xs transition cursor-pointer"
              >
                <span>Launch Scenario in Planner</span>
                <ArrowRight size={14} />
              </button>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Popular Master Itineraries Showcase */}
      <section className="relative z-10 max-w-6xl mx-auto px-4 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 backdrop-blur-xl border border-white/15 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-indigo-300">
              <Globe2 size={13} /> Handcrafted Journeys
            </span>
            <h2 className="mt-3 text-3xl sm:text-4xl font-extrabold text-white">
              Popular Master Itineraries
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate('/explore')}
            className="inline-flex items-center gap-2 rounded-full bg-white/10 backdrop-blur-xl border border-white/15 hover:bg-white/15 px-5 py-2.5 text-sm font-bold text-white transition cursor-pointer"
          >
            <span>View All Destinations</span>
            <ArrowRight size={15} />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {CURATED_ITINERARIES.slice(0, 3).map((trip) => (
            <motion.div
              key={trip.id}
              initial={{ opacity: 0, y: 32 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              whileHover={{ y: -6 }}
              transition={{ duration: 0.45 }}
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
              className="rounded-3xl bg-white/10 backdrop-blur-xl border border-white/15 overflow-hidden shadow-2xl cursor-pointer flex flex-col justify-between hover:border-cyan-400/40 transition-colors"
            >
              <div>
                <div className="relative h-48">
                  <img src={trip.cover_image} alt={trip.destination} className="w-full h-full object-cover" loading="lazy" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#090d16] via-transparent to-transparent" />
                  <span className="absolute top-3 left-3 rounded-full bg-slate-950/70 backdrop-blur-md border border-white/15 px-3 py-1 text-xs font-bold text-cyan-300">
                    {trip.category}
                  </span>
                  <span className="absolute top-3 right-3 rounded-full bg-slate-950/70 backdrop-blur-md border border-white/15 px-3 py-1 text-xs font-semibold text-white inline-flex items-center gap-1">
                    <Clock size={12} /> {trip.duration}
                  </span>
                </div>
                <div className="p-5">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-cyan-300 mb-1">
                    <MapPin size={13} />
                    <span>{trip.destination}</span>
                  </div>
                  <h4 className="text-lg font-extrabold text-white">{trip.title}</h4>
                  <p className="mt-2 text-xs text-slate-300 line-clamp-3 leading-relaxed">{trip.summary}</p>
                </div>
              </div>

              <div className="px-5 py-4 border-t border-white/10 flex items-center justify-between">
                <div>
                  <span className="block text-[10px] uppercase tracking-wider text-slate-400 font-bold">Est. Total</span>
                  <span className="text-sm font-extrabold text-emerald-300">{trip.estimated_total_cost}</span>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-bold text-cyan-300">
                  Unlock Plan <ArrowRight size={13} />
                </span>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Final CTA Section */}
      <section className="relative z-10 max-w-4xl mx-auto px-4 py-16 pb-24">
        <motion.div
          initial={{ opacity: 0, y: 36 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6 }}
          className="rounded-3xl bg-white/10 backdrop-blur-xl border border-white/15 p-8 sm:p-12 text-center shadow-[0_24px_70px_rgba(0,0,0,0.5)]"
        >
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-cyan-400/20 to-indigo-500/20 border border-cyan-400/30 flex items-center justify-center mx-auto mb-5">
            <Compass size={28} className="text-cyan-400" />
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white">
            Start Designing Your Custom Itinerary Now
          </h2>
          <p className="mt-3 text-slate-300 max-w-xl mx-auto text-sm sm:text-base">
            Turn spontaneous trip ideas into day-by-day routes, budgets, weather forecasts, and GPS waypoints — from weekend getaways to 2-month expeditions.
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                if (!user) loginAsGuest();
                navigate('/plan');
              }}
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-cyan-400 to-indigo-500 hover:from-cyan-300 hover:to-indigo-400 text-slate-950 font-extrabold px-6 py-3 text-sm shadow-lg shadow-cyan-500/25 transition cursor-pointer border-0"
            >
              <Sparkles size={16} />
              <span>Let's Explore & Plan</span>
              <ArrowRight size={16} />
            </button>
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="inline-flex items-center gap-2 rounded-full bg-white/10 hover:bg-white/15 border border-white/15 text-white font-bold px-6 py-3 text-sm transition cursor-pointer"
            >
              <User size={16} />
              <span>Sign In / Create Account</span>
            </button>
          </div>
        </motion.div>
      </section>
    </div>
  );
}
