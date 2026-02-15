import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, Lock, Check, Calendar as CalendarIcon } from "lucide-react";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

// --- Utility for cleaner tailwind classes ---
function cn(...inputs) {
  return twMerge(clsx(inputs));
}

// --- Logic Helpers (Unchanged) ---
const getMonthDays = (year, month) => {
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const days = [];

  for (let i = 1; i <= lastDay.getDate(); i++) {
    days.push(new Date(year, month, i));
  }

  return {
    days,
    startWeekday: firstDay.getDay() === 0 ? 6 : firstDay.getDay() - 1,
  };
};

const stateCycle = {
  idle: "selected",
  selected: "locked",
  locked: "idle",
};

// --- Modern Components ---

function Header({ monthKey, onPrev, onNext, prevDisabled, nextDisabled }) {
  return (
    <div className="flex items-center justify-between mb-8 px-2">
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={onPrev}
        disabled={prevDisabled}
        className={cn(
          "p-2 rounded-full bg-white/10 border border-white/10 text-white backdrop-blur-md transition-all",
          "hover:bg-white/20 hover:border-white/30",
          prevDisabled ? "opacity-30 cursor-not-allowed" : "shadow-lg"
        )}
      >
        <ChevronLeft size={20} />
      </motion.button>

      <div className="flex flex-col items-center">
        <motion.span 
          key={monthKey}
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="text-xl font-bold text-white tracking-wide"
        >
          {monthKey.split(" ")[0]}
        </motion.span>
        <span className="text-xs font-medium text-white/50 tracking-[0.2em] uppercase">
          {monthKey.split(" ")[1]}
        </span>
      </div>

      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={onNext}
        disabled={nextDisabled}
        className={cn(
          "p-2 rounded-full bg-white/10 border border-white/10 text-white backdrop-blur-md transition-all",
          "hover:bg-white/20 hover:border-white/30",
          nextDisabled ? "opacity-30 cursor-not-allowed" : "shadow-lg"
        )}
      >
        <ChevronRight size={20} />
      </motion.button>
    </div>
  );
}

function DateButton({ date, state, onClick, index }) {
  const isToday = new Date().toDateString() === date.toDateString();

  // Definition of styles per state
  const variants = {
    idle: "bg-white/5 border-white/5 text-white hover:bg-white/10 hover:border-white/20",
    selected: "bg-gradient-to-br from-indigo-500 to-purple-600 border-indigo-400/50 text-white shadow-indigo-500/40 shadow-lg ring-1 ring-white/20",
    locked: "bg-slate-800/50 border-slate-700 text-slate-500",
  };

  return (
    <motion.button
      layout
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ delay: index * 0.01 }}
      whileHover={{ scale: state === 'locked' ? 1 : 1.05 }}
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      className={cn(
        "relative h-12 w-full rounded-2xl flex flex-col items-center justify-center border transition-colors duration-300",
        variants[state],
        isToday && state === 'idle' && "ring-2 ring-indigo-400 ring-offset-2 ring-offset-slate-900"
      )}
    >
      <span className={cn("text-sm font-semibold z-10", state === "locked" && "line-through decoration-slate-500/50")}>
        {date.getDate()}
      </span>
      
      {/* Micro-indicators */}
      <AnimatePresence>
        {state === "selected" && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0 }}
            className="absolute -top-1 -right-1 w-4 h-4 bg-white rounded-full flex items-center justify-center text-indigo-600 shadow-sm"
          >
            <Check size={10} strokeWidth={4} />
          </motion.div>
        )}
        {state === "locked" && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 flex items-center justify-center bg-slate-900/40 rounded-2xl"
          >
            <Lock size={14} className="text-slate-400/80" />
          </motion.div>
        )}
      </AnimatePresence>
    </motion.button>
  );
}

function LegendItem({ label, colorClass, icon: Icon }) {
  return (
    <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/5 border border-white/5">
      <div className={cn("w-2 h-2 rounded-full", colorClass)} />
      <span className="text-xs font-medium text-white/70">{label}</span>
      {Icon && <Icon size={12} className="text-white/40 ml-1" />}
    </div>
  );
}

export default function App() {
  const today = new Date();
  const [monthOffset, setMonthOffset] = useState(0);
  const [dateStates, setDateStates] = useState({});

  const visibleDate = new Date(
    today.getFullYear(),
    today.getMonth() + monthOffset,
    1
  );

  const { days, startWeekday } = getMonthDays(
    visibleDate.getFullYear(),
    visibleDate.getMonth()
  );

  const monthKey = visibleDate.toLocaleString("default", {
    month: "long",
    year: "numeric",
  });

  const toggleDate = (dateKey) => {
    setDateStates((prev) => ({
      ...prev,
      [dateKey]: stateCycle[prev[dateKey] || "idle"],
    }));
  };

  return (
    <div className="min-h-screen w-full bg-[#0f172a] flex items-center justify-center p-6 relative overflow-hidden">
      {/* Ambient Background Effects */}
      <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] bg-indigo-600/20 rounded-full blur-[120px] animate-pulse" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[600px] h-[600px] bg-purple-600/20 rounded-full blur-[120px] animate-pulse delay-700" />

      {/* Main Card */}
      <motion.div 
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="relative w-full max-w-md"
      >
        {/* Decorative top bar */}
        <div className="absolute -top-3 left-6 right-6 h-6 bg-white/5 rounded-t-2xl blur-sm -z-10" />

        <div className="bg-slate-900/60 backdrop-blur-2xl border border-white/10 p-8 rounded-3xl shadow-2xl shadow-black/50">
          
          {/* Header Section */}
          <div className="flex items-center gap-3 mb-6 opacity-80">
            <div className="p-2 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-lg shadow-lg shadow-indigo-500/20">
              <CalendarIcon size={20} className="text-white" />
            </div>
            <h1 className="text-white font-semibold tracking-tight">Booking Schedule</h1>
          </div>

          <Header
            monthKey={monthKey}
            onPrev={() => setMonthOffset((m) => Math.max(0, m - 1))}
            onNext={() => setMonthOffset((m) => Math.min(2, m + 1))}
            prevDisabled={monthOffset === 0}
            nextDisabled={monthOffset === 2}
          />

          {/* Weekdays */}
          <div className="grid grid-cols-7 mb-4">
            {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
              <div key={d} className="text-center">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  {d}
                </span>
              </div>
            ))}
          </div>

          {/* Calendar Grid */}
          <div className="grid grid-cols-7 gap-3 mb-8">
            {Array.from({ length: startWeekday }).map((_, i) => (
              <div key={`empty-${i}`} />
            ))}

            {days.map((date, i) => {
              const key = date.toISOString().split("T")[0];
              const state = dateStates[key] || "idle";

              return (
                <DateButton
                  key={key}
                  date={date}
                  state={state}
                  index={i}
                  onClick={() => toggleDate(key)}
                />
              );
            })}
          </div>

          {/* Footer Legend */}
          <div className="flex justify-center gap-3 border-t border-white/5 pt-6">
            <LegendItem label="Available" colorClass="bg-white/40" />
            <LegendItem label="Selected" colorClass="bg-indigo-500 shadow-[0_0_10px_rgba(99,102,241,0.5)]" />
            <LegendItem label="Locked" colorClass="bg-slate-700" icon={Lock} />
          </div>
        </div>
      </motion.div>
    </div>
  );
}