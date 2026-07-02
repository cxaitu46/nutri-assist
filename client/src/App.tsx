import React, { useState, useEffect } from "react";
import { 
  ArrowRight, 
  Sparkles, 
  Flame, 
  Calendar, 
  GraduationCap,
  ChevronRight
} from "lucide-react";

import { User, DailyLog, Suggestion, DietPlan } from "./types";
import LNavbar from "./components/LNavbar";
import StatsMeters, { calculateDefaultTargets } from "./components/StatsMeters";
import FoodLogger from "./components/FoodLogger";
import DietSuggestions from "./components/DietSuggestions";
import DietPlanManager from "./components/DietPlanManager";
import ProfileSettings from "./components/ProfileSettings";

export default function App() {
  // Authentication states
  const [token, setToken] = useState<string | null>(localStorage.getItem("nutrition_token"));
  const [user, setUser] = useState<User | null>(
    localStorage.getItem("nutrition_user") ? JSON.parse(localStorage.getItem("nutrition_user")!) : null
  );

  // Authentication mode: "login" | "register"
  const [authMode, setAuthMode] = useState<"login" | "register">("login");

  // Core application tab state
  const [activeTab, setActiveTab] = useState<string>("dashboard");

  // Nutrition & Log states
  const [dailyLog, setDailyLog] = useState<DailyLog | null>(null);
  const [activePlan, setActivePlan] = useState<DietPlan | undefined>(() => {
    const saved = localStorage.getItem("active_diet_plan");
    return saved ? JSON.parse(saved) : undefined;
  });
  const [appliedSuggestion, setAppliedSuggestion] = useState<Suggestion | undefined>(() => {
    const saved = localStorage.getItem("applied_suggestion");
    return saved ? JSON.parse(saved) : undefined;
  });

  // Auth form states
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  
  const [regUsername, setRegUsername] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regAge, setRegAge] = useState<number | "">("");
  const [regWeight, setRegWeight] = useState<number | "">("");
  const [regHeight, setRegHeight] = useState<number | "">("");
  const [regGender, setRegGender] = useState("Male");
  const [regActivity, setRegActivity] = useState("sedentary");
  const [regGoal, setRegGoal] = useState("lose_weight");

  const [authError, setAuthError] = useState("");
  const [authLoading, setAuthLoading] = useState(false);

  // Synchronize daily log stats on start
  useEffect(() => {
    if (token && user) {
      const todayStr = new Date().toISOString().split("T")[0];
      fetchDailyLog(todayStr);
    }
  }, [token, user]);

  const fetchDailyLog = async (dateStr: string) => {
    try {
      const response = await fetch(`/api/nutrition/log?date=${dateStr}`, {
        headers: {
          "Authorization": `Bearer ${token}`
        }
      });
      if (response.ok) {
        const data = await response.json();
        setDailyLog(data);
      }
    } catch (e) {
      console.error("Failed to load daily log on init", e);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthLoading(true);
    setAuthError("");

    try {
      const response = await fetch("/api/users/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: loginEmail, password: loginPassword })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Login failed");
      }

      localStorage.setItem("nutrition_token", data.token);
      localStorage.setItem("nutrition_user", JSON.stringify(data.user));
      setToken(data.token);
      setUser(data.user);
      setLoginEmail("");
      setLoginPassword("");
    } catch (err: any) {
      setAuthError(err.message || "Login server issue. Please try again.");
    } finally {
      setAuthLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthLoading(true);
    setAuthError("");

    if (!regUsername || !regEmail || !regPassword || !regAge || !regWeight || !regHeight) {
      setAuthError("Please complete all registration parameters");
      setAuthLoading(false);
      return;
    }

    try {
      const response = await fetch("/api/users/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: regUsername,
          email: regEmail,
          password: regPassword,
          age: Number(regAge),
          weight: Number(regWeight),
          height: Number(regHeight),
          gender: regGender,
          activityLevel: regActivity,
          goal: regGoal
        })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Registration failed");
      }

      localStorage.setItem("nutrition_token", data.token);
      localStorage.setItem("nutrition_user", JSON.stringify(data.user));
      setToken(data.token);
      setUser(data.user);

      // Clear fields
      setRegUsername("");
      setRegEmail("");
      setRegPassword("");
      setRegAge("");
      setRegWeight("");
      setRegHeight("");
    } catch (err: any) {
      setAuthError(err.message || "Could not register account");
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("nutrition_token");
    localStorage.removeItem("nutrition_user");
    localStorage.removeItem("active_diet_plan");
    localStorage.removeItem("applied_suggestion");
    setToken(null);
    setUser(null);
    setActivePlan(undefined);
    setAppliedSuggestion(undefined);
    setActiveTab("dashboard");
  };

  const handleApplySuggestion = (suggestion: Suggestion) => {
    setAppliedSuggestion(suggestion);
    setActivePlan(undefined); // suggestion overrides active manual plan
    localStorage.setItem("applied_suggestion", JSON.stringify(suggestion));
    localStorage.removeItem("active_diet_plan");
    setActiveTab("dashboard");
  };

  const handleApplyPlan = (plan: DietPlan) => {
    setActivePlan(plan);
    setAppliedSuggestion(undefined); // plan overrides suggestion
    localStorage.setItem("active_diet_plan", JSON.stringify(plan));
    localStorage.removeItem("applied_suggestion");
    setActiveTab("dashboard");
  };

  const handleProfileUpdated = (updatedUser: User) => {
    setUser(updatedUser);
    localStorage.setItem("nutrition_user", JSON.stringify(updatedUser));
  };

  // If not logged in, render the clean marketing landing and auth cards
  if (!token || !user) {
    return (
      <div className="min-h-screen bg-[#F1F5F9] flex flex-col justify-between">
        {/* Landing Header */}
        <header className="w-full border-b border-[#CBD5E1] bg-white sticky top-0 z-50">
          <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-[#0F172A] flex items-center justify-center rounded-none">
                <div className="w-4 h-4 bg-[#22C55E] rounded-none"></div>
              </div>
              <span className="font-bold text-lg tracking-tight text-[#0F172A] font-sans">NUTRITION.OS</span>
            </div>

            <button
              onClick={() => {
                setAuthMode("login");
                const card = document.getElementById("auth-form-card");
                if (card) card.scrollIntoView({ behavior: "smooth" });
              }}
              className="text-xs font-bold uppercase tracking-wider text-[#0F172A] hover:bg-slate-50 px-4 py-2 rounded-none border border-[#CBD5E1] transition-colors cursor-pointer"
            >
              Sign In
            </button>
          </div>
        </header>

        {/* Hero Section */}
        <main className="flex-grow">
          <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-7 space-y-6 text-left">
              <div className="inline-flex items-center gap-1.5 rounded-none bg-emerald-50 px-3.5 py-1 text-[10px] font-black uppercase tracking-[0.15em] text-[#22C55E] border border-emerald-100">
                <Sparkles className="h-3.5 w-3.5 text-[#22C55E]" />
                <span>Modern Nutrition & Dietary Planning Dashboard</span>
              </div>
              
              <h2 className="text-4xl font-light tracking-tight text-[#0F172A] sm:text-5xl uppercase tracking-[0.05em] leading-tight">
                Unlock Intelligent <br />
                <span className="font-bold text-[#22C55E]">Nutrition & Diets</span>
              </h2>
              
              <p className="text-slate-500 text-sm max-w-xl leading-relaxed font-normal">
                A comprehensive system combining dynamic meal tracking, custom timelines, and custom-tailored dietary strategies. Match your biometrics, track macronutrient progress, and adapt meal plans efficiently.
              </p>

              {/* Value Props */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 max-w-lg text-left">
                <div className="p-4 bg-white border border-[#CBD5E1] rounded-none">
                  <Flame className="h-5 w-5 text-amber-500 mb-2" />
                  <p className="text-xs font-bold uppercase tracking-wider text-[#0F172A]">Meal Tracking</p>
                  <p className="text-[10px] text-[#64748B] font-medium mt-2 leading-relaxed">Log foods, adjust portions, track calories & macros.</p>
                </div>
                <div className="p-4 bg-white border border-[#CBD5E1] rounded-none">
                  <Sparkles className="h-5 w-5 text-[#22C55E] mb-2" />
                  <p className="text-xs font-bold uppercase tracking-wider text-[#0F172A]">Dietary Analytics</p>
                  <p className="text-[10px] text-[#64748B] font-medium mt-2 leading-relaxed">Instant biometric evaluations and meal schedule hints.</p>
                </div>
                <div className="p-4 bg-white border border-[#CBD5E1] rounded-none">
                  <Calendar className="h-5 w-5 text-indigo-500 mb-2" />
                  <p className="text-xs font-bold uppercase tracking-wider text-[#0F172A]">Diet Plans</p>
                  <p className="text-[10px] text-[#64748B] font-medium mt-2 leading-relaxed">Design active timelines and establish calorie deficits.</p>
                </div>
              </div>
            </div>

            {/* Auth Form Card */}
            <div id="auth-form-card" className="lg:col-span-5 w-full">
              <div className="bg-white border border-[#CBD5E1] p-6 rounded-none space-y-6">
                <div className="flex border-b border-[#CBD5E1] pb-0.5">
                  <button
                    onClick={() => { setAuthMode("login"); setAuthError(""); }}
                    className={`flex-1 text-center pb-3 text-xs font-bold uppercase tracking-wider border-b-2 transition-colors cursor-pointer rounded-none outline-none ${
                      authMode === "login"
                        ? "border-[#0F172A] text-[#0F172A]"
                        : "border-transparent text-slate-400 hover:text-slate-600"
                    }`}
                  >
                    Login
                  </button>
                  <button
                    onClick={() => { setAuthMode("register"); setAuthError(""); }}
                    className={`flex-1 text-center pb-3 text-xs font-bold uppercase tracking-wider border-b-2 transition-colors cursor-pointer rounded-none outline-none ${
                      authMode === "register"
                        ? "border-[#0F172A] text-[#0F172A]"
                        : "border-transparent text-slate-400 hover:text-slate-600"
                    }`}
                  >
                    Create Account
                  </button>
                </div>

                {authError && (
                  <div className="rounded-none bg-rose-50 border border-rose-200 p-3.5 text-xs font-semibold uppercase tracking-wider text-rose-700">
                    {authError}
                  </div>
                )}

                {authMode === "login" ? (
                  /* Login form */
                  <form onSubmit={handleLogin} className="space-y-4">
                    <div>
                      <label className="block text-[10px] uppercase font-bold text-[#64748B] mb-1.5">Email Address</label>
                      <input
                        type="email"
                        placeholder="john.doe@example.com"
                        value={loginEmail}
                        onChange={(e) => setLoginEmail(e.target.value)}
                        className="w-full px-3 py-2 border border-[#CBD5E1] rounded-none text-xs focus:outline-none focus:border-[#0F172A]"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase font-bold text-[#64748B] mb-1.5">Password</label>
                      <input
                        type="password"
                        placeholder="••••••••"
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        className="w-full px-3 py-2 border border-[#CBD5E1] rounded-none text-xs focus:outline-none focus:border-[#0F172A]"
                        required
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={authLoading}
                      className="w-full py-2.5 bg-[#0F172A] hover:bg-slate-800 text-white rounded-none text-xs font-bold uppercase tracking-wider transition-colors flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                    >
                      {authLoading ? "Logging in..." : "Access Account"}
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </form>
                ) : (
                  /* Registration Form */
                  <form onSubmit={handleRegister} className="space-y-4 max-h-[440px] overflow-y-auto pr-1">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] uppercase font-bold text-[#64748B] mb-1.5">Username</label>
                        <input
                          type="text"
                          placeholder="johndoe"
                          value={regUsername}
                          onChange={(e) => setRegUsername(e.target.value)}
                          className="w-full px-3 py-2 border border-[#CBD5E1] rounded-none text-xs focus:outline-none focus:border-[#0F172A]"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] uppercase font-bold text-[#64748B] mb-1.5">Email</label>
                        <input
                          type="email"
                          placeholder="john@example.com"
                          value={regEmail}
                          onChange={(e) => setRegEmail(e.target.value)}
                          className="w-full px-3 py-2 border border-[#CBD5E1] rounded-none text-xs focus:outline-none focus:border-[#0F172A]"
                          required
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] uppercase font-bold text-[#64748B] mb-1.5">Password</label>
                      <input
                        type="password"
                        placeholder="Create password"
                        value={regPassword}
                        onChange={(e) => setRegPassword(e.target.value)}
                        className="w-full px-3 py-2 border border-[#CBD5E1] rounded-none text-xs focus:outline-none focus:border-[#0F172A]"
                        required
                      />
                    </div>

                    <div className="grid grid-cols-3 gap-2.5">
                      <div>
                        <label className="block text-[10px] uppercase font-bold text-[#64748B] mb-1.5">Age (yrs)</label>
                        <input
                          type="number"
                          min="1"
                          max="120"
                          value={regAge}
                          onChange={(e) => setRegAge(e.target.value !== "" ? Number(e.target.value) : "")}
                          className="w-full px-3 py-2 border border-[#CBD5E1] rounded-none text-xs focus:outline-none focus:border-[#0F172A]"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] uppercase font-bold text-[#64748B] mb-1.5">Weight (kg)</label>
                        <input
                          type="number"
                          step="0.1"
                          min="10"
                          value={regWeight}
                          onChange={(e) => setRegWeight(e.target.value !== "" ? Number(e.target.value) : "")}
                          className="w-full px-3 py-2 border border-[#CBD5E1] rounded-none text-xs focus:outline-none focus:border-[#0F172A]"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] uppercase font-bold text-[#64748B] mb-1.5">Height (cm)</label>
                        <input
                          type="number"
                          min="50"
                          value={regHeight}
                          onChange={(e) => setRegHeight(e.target.value !== "" ? Number(e.target.value) : "")}
                          className="w-full px-3 py-2 border border-[#CBD5E1] rounded-none text-xs focus:outline-none focus:border-[#0F172A]"
                          required
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] uppercase font-bold text-[#64748B] mb-1.5">Gender</label>
                        <select
                          value={regGender}
                          onChange={(e) => setRegGender(e.target.value)}
                          className="w-full px-3 py-2 border border-[#CBD5E1] rounded-none text-xs bg-white focus:outline-none focus:border-[#0F172A]"
                        >
                          <option value="Male">Male</option>
                          <option value="Female">Female</option>
                          <option value="Other">Other</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[10px] uppercase font-bold text-[#64748B] mb-1.5">Fitness Goal</label>
                        <select
                          value={regGoal}
                          onChange={(e) => setRegGoal(e.target.value)}
                          className="w-full px-3 py-2 border border-[#CBD5E1] rounded-none text-xs bg-white focus:outline-none focus:border-[#0F172A]"
                        >
                          <option value="lose_weight">Lose Weight</option>
                          <option value="maintain">Maintenance</option>
                          <option value="gain_weight">Gain Weight</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] uppercase font-bold text-[#64748B] mb-1.5">Activity Factor</label>
                      <select
                        value={regActivity}
                        onChange={(e) => setRegActivity(e.target.value)}
                        className="w-full px-3 py-2 border border-[#CBD5E1] rounded-none text-xs bg-white focus:outline-none focus:border-[#0F172A]"
                      >
                        <option value="sedentary">Sedentary (minimal exercise)</option>
                        <option value="light">Light (exercise 1-2 days/week)</option>
                        <option value="moderate">Moderate (exercise 3-5 days/week)</option>
                        <option value="active">Active (intensive exercise daily)</option>
                        <option value="very_active">Very Active (extreme sports/heavy job)</option>
                      </select>
                    </div>

                    <button
                      type="submit"
                      disabled={authLoading}
                      className="w-full mt-2 py-2.5 bg-[#0F172A] hover:bg-slate-800 text-white rounded-none text-xs font-bold uppercase tracking-wider transition-colors flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                    >
                      {authLoading ? "Creating account..." : "Complete Signup"}
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </main>

        <footer className="w-full border-t border-[#CBD5E1] bg-white py-6 text-xs font-semibold text-[#64748B]">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row justify-between items-center gap-4">
            <p>© 2026 NUTRITION.OS. All rights reserved.</p>
            <div className="font-mono">NUTRITION.OS v1.4.2</div>
          </div>
        </footer>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F1F5F9] flex flex-col justify-between">
      {/* Authed Header */}
      <LNavbar user={user} activeTab={activeTab} setActiveTab={setActiveTab} onLogout={handleLogout} />

      {/* Main Content Area */}
      <main className="flex-grow mx-auto max-w-7xl w-full px-4 py-8 sm:px-6 lg:px-8">
        {activeTab === "dashboard" && (
          <div className="space-y-6">
            {/* Quick Greeting Banner */}
            <div className="bg-white border border-[#CBD5E1] p-6 rounded-none flex flex-col md:flex-row justify-between items-start md:items-center gap-6 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-[#22C55E] opacity-5 translate-x-16 -translate-y-16 rotate-45 pointer-events-none"></div>
              <div>
                <h2 className="text-xl font-light uppercase tracking-[0.05em] text-[#0F172A]">
                  Welcome back, <span className="font-bold text-[#22C55E]">{user.username}</span>!
                </h2>
                <p className="text-[10px] uppercase font-bold text-slate-400 mt-1">Metabolic status and physical progress indicators synced.</p>
              </div>

              {/* Status Banner */}
              <div className="flex flex-wrap gap-2 relative z-10">
                <span className="text-[10px] font-bold text-indigo-700 bg-indigo-50 border border-indigo-100 rounded-none px-3 py-1 uppercase tracking-wider">
                  Goal: {user.goal.replace("_", " ")}
                </span>
                {activePlan && (
                  <span className="text-[10px] font-bold text-amber-700 bg-amber-50 border border-amber-100 rounded-none px-3 py-1 uppercase tracking-wider">
                    Plan: {activePlan.title}
                  </span>
                )}
                {appliedSuggestion && (
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-100 rounded-none px-3 py-1 uppercase tracking-wider flex items-center gap-1">
                    <Sparkles className="h-3 w-3 text-emerald-600" />
                    Target Applied
                  </span>
                )}
              </div>
            </div>

            {/* Progress Meters (Combines Core Metrics + Daily Nutrition side-by-side in a bento-grid) */}
            <StatsMeters dailyLog={dailyLog || { id: "", userId: user.id, date: "", meals: [], totalCalories: 0, totalCarbs: 0, totalProtein: 0, totalFat: 0 }} user={user} activePlan={activePlan} />

            {/* Dashboard widgets and shortcut cards */}
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {/* Healthy nutrition suggestions / guidelines */}
              <div className="bg-white border border-[#CBD5E1] p-6 rounded-none flex flex-col justify-between">
                <div>
                  <h3 className="text-xs font-black uppercase tracking-[0.2em] text-[#0F172A] mb-4 flex items-center gap-1.5">
                    <GraduationCap className="h-5 w-5 text-[#22C55E]" />
                    Adherence & Balanced Diet Tips
                  </h3>
                  <div className="space-y-3.5 text-xs text-slate-500 leading-relaxed font-normal">
                    <p className="flex gap-2.5 items-start">
                      <span className="h-1.5 w-1.5 bg-[#22C55E] shrink-0 mt-2 rounded-none" />
                      <span><strong>Hydrate Frequently:</strong> Consume at least 2.5 to 3 liters of fresh water daily to support muscle metabolism and nutrient transfer.</span>
                    </p>
                    <p className="flex gap-2.5 items-start">
                      <span className="h-1.5 w-1.5 bg-[#22C55E] shrink-0 mt-2 rounded-none" />
                      <span><strong>Pace Your Protein:</strong> Distribute proteins evenly across meals (e.g. Greek yogurt at breakfast, salmon at meals) to optimize recovery.</span>
                    </p>
                    <p className="flex gap-2.5 items-start">
                      <span className="h-1.5 w-1.5 bg-[#22C55E] shrink-0 mt-2 rounded-none" />
                      <span><strong>Rest and Sleep:</strong> Muscle synthesis and hormone regulation mostly take place during deep REM sleep. Prioritize 7.5 to 8 hours daily.</span>
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => setActiveTab("track")}
                  className="w-full mt-6 py-2 px-4 rounded-none bg-slate-50 hover:bg-[#22C55E]/10 hover:text-[#22C55E] border border-[#CBD5E1] hover:border-[#22C55E]/20 text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center justify-center gap-1 cursor-pointer transition-colors"
                >
                  <span>Log Today's Meal Items</span>
                  <ChevronRight className="h-4 w-4 text-[#22C55E]" />
                </button>
              </div>

              {/* Suggestions / Shortcut Card */}
              <div className="bg-white border border-[#CBD5E1] p-6 rounded-none flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-1.5 rounded-none bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-bold text-[#22C55E] border border-[#22C55E]/20 w-fit mb-3 uppercase tracking-wider">
                    <Sparkles className="h-3 w-3 text-[#22C55E]" />
                    <span>Nutritional Analysis Engine</span>
                  </div>
                  <h3 className="text-xs font-black uppercase tracking-[0.15em] text-[#0F172A] mb-2">
                    Personalized Macro Budgeting
                  </h3>
                  <p className="text-xs text-slate-500 leading-relaxed font-normal">
                    Let our analytical model evaluate your biological metrics, current daily physical activity, and goal to formulate targeted macro distributions and pacing schedules automatically.
                  </p>

                  {appliedSuggestion && (
                    <div className="mt-4 p-3 bg-slate-50 border border-[#CBD5E1] rounded-none text-[10px] text-slate-600 font-bold uppercase tracking-wider">
                      <strong>Current applied target:</strong> {appliedSuggestion.calorieIntake} kcal • {appliedSuggestion.proteinNeeds} • {appliedSuggestion.carbohydrateNeeds} Carbs.
                    </div>
                  )}
                </div>

                <div className="flex gap-3 mt-6">
                  <button
                    onClick={() => setActiveTab("diet-advice")}
                    className="flex-1 py-2 px-4 rounded-none bg-[#0F172A] hover:bg-slate-800 text-white text-xs font-bold uppercase tracking-wider transition-colors flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    Consult Advisor
                  </button>
                  <button
                    onClick={() => setActiveTab("plans")}
                    className="flex-1 py-2 px-4 border border-[#CBD5E1] rounded-none text-slate-600 hover:bg-slate-50 text-xs font-bold uppercase tracking-wider transition-colors flex items-center justify-center gap-1 cursor-pointer"
                  >
                    Manage Plans
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "track" && (
          <FoodLogger token={token} initialDate={new Date().toISOString().split("T")[0]} onLogUpdated={setDailyLog} />
        )}

        {activeTab === "diet-advice" && (
          <DietSuggestions token={token} user={user} onSuggestionApplied={handleApplySuggestion} />
        )}

        {activeTab === "plans" && (
          <DietPlanManager token={token} onPlanApplied={handleApplyPlan} />
        )}

        {activeTab === "profile" && (
          <ProfileSettings token={token} user={user} onProfileUpdated={handleProfileUpdated} />
        )}
      </main>

      {/* Footer containing live systems status indicators */}
      <footer className="w-full border-t border-[#CBD5E1] bg-white py-6 text-xs font-semibold text-[#64748B]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex flex-wrap gap-4">
            <div className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-[#22C55E]"></span> Backend API Active</div>
            <div className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-[#22C55E]"></span> Nutrition DB Synced</div>
            <div className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-[#22C55E]"></span> Recommendation Engine Online</div>
          </div>
          <div className="font-mono text-[10px] uppercase tracking-wider text-slate-400">NUTRITION.OS v1.4.2</div>
        </div>
      </footer>
    </div>
  );
}
