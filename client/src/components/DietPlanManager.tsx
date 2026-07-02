import React, { useState, useEffect } from "react";
import { 
  Calendar, 
  Plus, 
  Trash2, 
  Sparkles, 
  Flame, 
  ListPlus,
  CheckCircle2,
  CalendarDays
} from "lucide-react";
import { DietPlan, Suggestion } from "../types";

interface DietPlanManagerProps {
  token: string;
  onPlanApplied: (plan: DietPlan) => void;
}

export default function DietPlanManager({ token, onPlanApplied }: DietPlanManagerProps) {
  const [plans, setPlans] = useState<DietPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Create form state
  const [isCreating, setIsCreating] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [goal, setGoal] = useState("Weight Loss");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [dailyCalorieTarget, setDailyCalorieTarget] = useState<number | "">("");
  const [dailyCarbTarget, setDailyCarbTarget] = useState<number | "">("");
  const [dailyProteinTarget, setDailyProteinTarget] = useState<number | "">("");
  const [dailyFatTarget, setDailyFatTarget] = useState<number | "">("");

  // Meals layout
  const [breakfastDesc, setBreakfastDesc] = useState("");
  const [lunchDesc, setLunchDesc] = useState("");
  const [snackDesc, setSnackDesc] = useState("");
  const [dinnerDesc, setDinnerDesc] = useState("");

  // Autofill recommendation reference
  const [latestSuggestion, setLatestSuggestion] = useState<Suggestion | null>(null);

  useEffect(() => {
    fetchPlans();
    fetchLatestSuggestion();
  }, []);

  const fetchPlans = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/nutrition/plans", {
        headers: {
          "Authorization": `Bearer ${token}`
        }
      });
      if (!response.ok) {
        throw new Error("Failed to fetch diet plans");
      }
      const data = await response.json();
      setPlans(data);
    } catch (err: any) {
      setError(err.message || "Failed to load plans.");
    } finally {
      setLoading(false);
    }
  };

  const fetchLatestSuggestion = async () => {
    try {
      const response = await fetch("/api/nutrition/suggestions", {
        headers: {
          "Authorization": `Bearer ${token}`
        }
      });
      if (response.ok) {
        const data = await response.json();
        if (data && data.length > 0) {
          setLatestSuggestion(data[0]);
        }
      }
    } catch (e) {
      console.error("Failed to load suggestions for autofill", e);
    }
  };

  const handleAutofillAI = () => {
    if (!latestSuggestion) return;
    
    setDailyCalorieTarget(latestSuggestion.calorieIntake);
    
    // Parse ranges e.g. "150g - 200g" -> take average or lower limit
    const parseMacroStr = (str: string) => {
      const num = parseInt(str.replace(/[^0-9]/g, ""));
      return isNaN(num) ? "" : num;
    };

    setDailyCarbTarget(parseMacroStr(latestSuggestion.carbohydrateNeeds));
    setDailyProteinTarget(parseMacroStr(latestSuggestion.proteinNeeds));
    setDailyFatTarget(Math.round((latestSuggestion.calorieIntake * 0.25) / 9));

    // Fill meals recommendation text based on suggestions foods
    const recommendedFoodsStr = latestSuggestion.foods.map(f => `${f.name} (${f.grams})`).join(", ");
    setBreakfastDesc(`Healthy breakfast incorporating recommended food item if possible: ${latestSuggestion.foods[0]?.name || 'Greek Yogurt'}.`);
    setLunchDesc(`Grilled meal with high quality fiber and proteins like ${latestSuggestion.foods[1]?.name || 'Chicken breast'}.`);
    setSnackDesc(`Mid-afternoon snack focusing on ${latestSuggestion.foods[2]?.name || 'Almonds'}.`);
    setDinnerDesc(`Nutritious dinner focused around ${recommendedFoodsStr}.`);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!title || !startDate || !endDate || !dailyCalorieTarget) {
      setError("Please complete all required fields");
      return;
    }

    try {
      const meals = [
        { name: "Breakfast Plan", description: breakfastDesc || "A fiber-rich balanced breakfast" },
        { name: "Lunch Plan", description: lunchDesc || "A nutrient-dense healthy lunch" },
        { name: "Snack Plan", description: snackDesc || "Healthy snack option" },
        { name: "Dinner Plan", description: dinnerDesc || "Light, low-carb healthy dinner" }
      ];

      const response = await fetch("/api/nutrition/plans", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          title,
          description,
          goal,
          startDate,
          endDate,
          dailyCalorieTarget: Number(dailyCalorieTarget),
          dailyCarbTarget: Number(dailyCarbTarget || 150),
          dailyProteinTarget: Number(dailyProteinTarget || 80),
          dailyFatTarget: Number(dailyFatTarget || 50),
          recommendedMeals: meals
        })
      });

      if (!response.ok) {
        throw new Error("Failed to register diet plan");
      }

      const newPlan = await response.json();
      setPlans((prev) => [newPlan, ...prev]);
      setIsCreating(false);

      // Reset fields
      setTitle("");
      setDescription("");
      setGoal("Weight Loss");
      setStartDate("");
      setEndDate("");
      setDailyCalorieTarget("");
      setDailyCarbTarget("");
      setDailyProteinTarget("");
      setDailyFatTarget("");
      setBreakfastDesc("");
      setLunchDesc("");
      setSnackDesc("");
      setDinnerDesc("");
    } catch (err: any) {
      setError(err.message || "Failed to submit diet plan");
    }
  };

  const handleDelete = async (planId: string) => {
    if (!confirm("Are you sure you want to delete this diet plan?")) return;
    try {
      const response = await fetch(`/api/nutrition/plans/${planId}`, {
        method: "DELETE",
        headers: {
          "Authorization": `Bearer ${token}`
        }
      });
      if (response.ok) {
        setPlans((prev) => prev.filter(p => p.id !== planId));
      } else {
        throw new Error("Failed to delete plan");
      }
    } catch (err: any) {
      setError(err.message || "Could not delete plan.");
    }
  };

  if (loading && plans.length === 0) {
    return (
      <div className="flex h-48 items-center justify-center">
        <div className="h-6 w-6 animate-spin rounded-none border-2 border-slate-200 border-t-[#0F172A]"></div>
      </div>
    );
  }

  return (
    <div id="diet-plan-manager-section" className="space-y-6">
      {/* Header and Add button */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-light uppercase tracking-[0.05em] text-[#0F172A]">My Diet Plans</h2>
          <p className="text-[10px] uppercase font-bold text-[#64748B] mt-1">Create custom timelines and adhere to nutritional constraints</p>
        </div>

        {!isCreating && (
          <button
            onClick={() => setIsCreating(true)}
            className="px-4 py-2.5 bg-[#0F172A] hover:bg-slate-800 text-white rounded-none text-xs font-bold uppercase tracking-wider transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Plus className="h-4.5 w-4.5" />
            Create Diet Plan
          </button>
        )}
      </div>

      {error && (
        <div className="rounded-none bg-rose-50 border border-rose-200 p-4 text-xs font-semibold uppercase tracking-wider text-rose-700">
          {error}
        </div>
      )}

      {isCreating ? (
        /* Create Diet Plan Form */
        <div className="bg-white border border-[#CBD5E1] p-6 rounded-none max-w-3xl">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-[#CBD5E1] pb-4 mb-5 gap-3">
            <div>
              <h3 className="text-xs font-black uppercase tracking-[0.15em] text-[#0F172A]">New Diet Plan Builder</h3>
              <p className="text-[10px] uppercase font-bold text-slate-400 mt-1">Design your custom nutritional cycle and meal suggestions</p>
            </div>
            
            {latestSuggestion && (
              <button
                type="button"
                onClick={handleAutofillAI}
                className="px-3 py-1.5 bg-[#22C55E]/10 hover:bg-[#22C55E]/20 text-[#22C55E] border border-[#22C55E]/20 rounded-none text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Autofill from suggestions
              </button>
            )}
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-[10px] uppercase font-bold text-[#64748B] mb-1.5">Plan Title</label>
                <input
                  type="text"
                  placeholder="e.g. 8-Week Shred & Deficit"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3 py-2 border border-[#CBD5E1] rounded-none text-xs focus:outline-none focus:border-[#0F172A]"
                  required
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase font-bold text-[#64748B] mb-1.5">Goal Type</label>
                <select
                  value={goal}
                  onChange={(e) => setGoal(e.target.value)}
                  className="w-full px-3 py-2 border border-[#CBD5E1] rounded-none text-xs bg-white focus:outline-none focus:border-[#0F172A]"
                >
                  <option value="Weight Loss">Weight Loss</option>
                  <option value="Maintenance">Maintenance</option>
                  <option value="Muscle Gain">Muscle Gain</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[10px] uppercase font-bold text-[#64748B] mb-1.5">Plan Description</label>
              <textarea
                placeholder="e.g. Focus on high protein foods, leafy greens and clean macro splits to drop bodyfat."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={2}
                className="w-full px-3 py-2 border border-[#CBD5E1] rounded-none text-xs resize-none focus:outline-none focus:border-[#0F172A]"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-[10px] uppercase font-bold text-[#64748B] mb-1.5">Start Date</label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full px-3 py-2 border border-[#CBD5E1] rounded-none text-xs bg-white cursor-pointer focus:outline-none focus:border-[#0F172A]"
                  required
                />
              </div>
              <div>
                <label className="block text-[10px] uppercase font-bold text-[#64748B] mb-1.5">End Date</label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full px-3 py-2 border border-[#CBD5E1] rounded-none text-xs bg-white cursor-pointer focus:outline-none focus:border-[#0F172A]"
                  required
                />
              </div>
            </div>

            {/* Targets Section */}
            <div className="bg-[#F8FAFC] border border-[#CBD5E1] p-4 rounded-none">
              <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-[#0F172A] mb-4 flex items-center gap-1.5">
                <Flame className="h-4 w-4 text-[#22C55E]" />
                Daily Nutritional Constraints
              </h4>
              <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
                <div>
                  <label className="block text-[10px] uppercase font-bold text-[#64748B] mb-1.5">Calories (kcal)</label>
                  <input
                    type="number"
                    value={dailyCalorieTarget}
                    onChange={(e) => setDailyCalorieTarget(e.target.value !== "" ? Number(e.target.value) : "")}
                    className="w-full px-3 py-1.5 border border-[#CBD5E1] rounded-none text-xs bg-white focus:outline-none focus:border-[#0F172A]"
                    placeholder="e.g. 1800"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase font-bold text-[#64748B] mb-1.5">Proteins (g)</label>
                  <input
                    type="number"
                    value={dailyProteinTarget}
                    onChange={(e) => setDailyProteinTarget(e.target.value !== "" ? Number(e.target.value) : "")}
                    className="w-full px-3 py-1.5 border border-[#CBD5E1] rounded-none text-xs bg-white focus:outline-none focus:border-[#0F172A]"
                    placeholder="e.g. 120"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase font-bold text-[#64748B] mb-1.5">Carbs (g)</label>
                  <input
                    type="number"
                    value={dailyCarbTarget}
                    onChange={(e) => setDailyCarbTarget(e.target.value !== "" ? Number(e.target.value) : "")}
                    className="w-full px-3 py-1.5 border border-[#CBD5E1] rounded-none text-xs bg-white focus:outline-none focus:border-[#0F172A]"
                    placeholder="e.g. 150"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase font-bold text-[#64748B] mb-1.5">Fats (g)</label>
                  <input
                    type="number"
                    value={dailyFatTarget}
                    onChange={(e) => setDailyFatTarget(e.target.value !== "" ? Number(e.target.value) : "")}
                    className="w-full px-3 py-1.5 border border-[#CBD5E1] rounded-none text-xs bg-white focus:outline-none focus:border-[#0F172A]"
                    placeholder="e.g. 50"
                  />
                </div>
              </div>
            </div>

            {/* Recommended Meals */}
            <div className="space-y-3">
              <h4 className="text-xs font-black uppercase tracking-[0.2em] text-[#94A3B8] mb-1.5">
                Plan Meal Outlines
              </h4>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-[10px] uppercase font-bold text-[#64748B] mb-1">Breakfast Plan Outline</label>
                  <input
                    type="text"
                    placeholder="e.g. Oatmeal with protein scoop & fresh banana"
                    value={breakfastDesc}
                    onChange={(e) => setBreakfastDesc(e.target.value)}
                    className="w-full px-3 py-2 border border-[#CBD5E1] rounded-none text-xs focus:outline-none focus:border-[#0F172A]"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase font-bold text-[#64748B] mb-1">Lunch Plan Outline</label>
                  <input
                    type="text"
                    placeholder="e.g. Grilled salmon, cooked brown rice & broccoli"
                    value={lunchDesc}
                    onChange={(e) => setLunchDesc(e.target.value)}
                    className="w-full px-3 py-2 border border-[#CBD5E1] rounded-none text-xs focus:outline-none focus:border-[#0F172A]"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase font-bold text-[#64748B] mb-1">Snack Plan Outline</label>
                  <input
                    type="text"
                    placeholder="e.g. Fat-free greek yogurt & almonds"
                    value={snackDesc}
                    onChange={(e) => setSnackDesc(e.target.value)}
                    className="w-full px-3 py-2 border border-[#CBD5E1] rounded-none text-xs focus:outline-none focus:border-[#0F172A]"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase font-bold text-[#64748B] mb-1">Dinner Plan Outline</label>
                  <input
                    type="text"
                    placeholder="e.g. Cooked egg-white scramble or tofu with sweet potato"
                    value={dinnerDesc}
                    onChange={(e) => setDinnerDesc(e.target.value)}
                    className="w-full px-3 py-2 border border-[#CBD5E1] rounded-none text-xs focus:outline-none focus:border-[#0F172A]"
                  />
                </div>
              </div>
            </div>

            <div className="flex gap-4 pt-4 border-t border-[#CBD5E1]">
              <button
                type="button"
                onClick={() => setIsCreating(false)}
                className="flex-1 py-2.5 border border-[#CBD5E1] text-[#0F172A] rounded-none text-xs font-bold uppercase tracking-wider hover:bg-slate-50 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 py-2.5 bg-[#22C55E] hover:bg-emerald-600 text-white rounded-none text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
              >
                Save and Establish Plan
              </button>
            </div>
          </form>
        </div>
      ) : (
        /* Plans List View */
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {plans.map((p) => (
            <div key={p.id} id={`diet-plan-card-${p.id}`} className="bg-white border border-[#CBD5E1] p-6 rounded-none flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[10px] font-bold text-[#22C55E] bg-[#22C55E]/10 border border-[#22C55E]/20 px-2 py-0.5 uppercase tracking-wider rounded-none">
                      Goal: {p.goal}
                    </span>
                    <h3 className="text-sm font-black uppercase tracking-[0.15em] text-[#0F172A] mt-3">{p.title}</h3>
                    <p className="text-xs text-slate-500 font-normal mt-1 leading-relaxed">{p.description}</p>
                  </div>

                  <button
                    onClick={() => handleDelete(p.id)}
                    className="text-slate-400 hover:text-rose-600 p-1.5 bg-white border border-[#CBD5E1] hover:bg-rose-50 hover:border-rose-200 transition-colors rounded-none cursor-pointer shrink-0"
                    title="Delete Plan"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                {/* Timeline and Metrics */}
                <div className="mt-4 flex flex-wrap items-center gap-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  <div className="flex items-center gap-1.5 bg-slate-50 border border-[#CBD5E1] px-2.5 py-1 rounded-none text-slate-600">
                    <CalendarDays className="h-3.5 w-3.5" />
                    <span className="font-mono">{p.startDate} to {p.endDate}</span>
                  </div>
                  <div className="flex items-center gap-1.5 bg-[#F8FAFC] border border-[#CBD5E1] px-2.5 py-1 rounded-none text-[#0F172A]">
                    <Flame className="h-3.5 w-3.5 text-[#22C55E]" />
                    <span>{p.dailyCalorieTarget} kcal/day</span>
                  </div>
                </div>

                {/* Recommended meals list */}
                <div className="mt-6 border-t border-[#CBD5E1] pt-4 space-y-3">
                  <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-[#94A3B8] mb-2">Meal Schedules</h4>
                  {p.recommendedMeals.map((meal, index) => (
                    <div key={index} className="flex gap-2.5 items-start">
                      <div className="h-1.5 w-1.5 bg-[#22C55E] mt-1.5 shrink-0 rounded-none" />
                      <div>
                        <p className="text-xs font-bold uppercase tracking-wider text-[#0F172A]">{meal.name}</p>
                        <p className="text-xs text-slate-500 font-normal mt-0.5 leading-relaxed">{meal.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-[#CBD5E1]">
                <button
                  onClick={() => onPlanApplied(p)}
                  className="w-full flex items-center justify-center gap-1.5 py-2 px-4 bg-slate-50 hover:bg-[#22C55E]/10 hover:text-[#22C55E] hover:border-[#22C55E]/20 border border-[#CBD5E1] text-[#0F172A] text-xs font-bold uppercase tracking-wider rounded-none transition-all cursor-pointer"
                >
                  <CheckCircle2 className="h-4 w-4 text-[#22C55E]" />
                  Set as Active Tracking Plan
                </button>
              </div>
            </div>
          ))}

          {plans.length === 0 && (
            <div className="bg-white border border-dashed border-[#CBD5E1] p-12 text-center rounded-none md:col-span-2">
              <Calendar className="mx-auto h-12 w-12 text-slate-300 mb-4" />
              <h3 className="text-xs font-black uppercase tracking-[0.2em] text-[#0F172A]">No diet plans created yet</h3>
              <p className="text-xs text-slate-400 max-w-sm mx-auto mt-2 mb-6 font-normal">
                Design custom dietary periods, set macro target ceilings and log meals to match.
              </p>
              <button
                onClick={() => setIsCreating(true)}
                className="px-5 py-2.5 bg-[#0F172A] hover:bg-slate-800 text-white rounded-none text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
              >
                Create your first plan
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
