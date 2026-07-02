import { Flame, Apple, ShieldAlert } from "lucide-react";
import { DailyLog, User, DietPlan } from "../types";

interface StatsMetersProps {
  dailyLog: DailyLog;
  user: User;
  activePlan?: DietPlan;
}

export function calculateDefaultTargets(user: User) {
  // Mifflin-St Jeor Equation
  let bmr = 10 * user.weight + 6.25 * user.height - 5 * user.age;
  if (user.gender.toLowerCase() === "male" || user.gender.toLowerCase() === "m") {
    bmr += 5;
  } else {
    bmr -= 161;
  }

  // Activity multiplier
  let multiplier = 1.2;
  switch (user.activityLevel.toLowerCase()) {
    case "light": multiplier = 1.375; break;
    case "moderate": multiplier = 1.55; break;
    case "active": multiplier = 1.725; break;
    case "very_active": multiplier = 1.9; break;
  }

  const tdee = bmr * multiplier;
  let calorieTarget = Math.round(tdee);

  if (user.goal === "lose_weight") {
    calorieTarget = Math.max(1200, Math.round(tdee - 500));
  } else if (user.goal === "gain_weight") {
    calorieTarget = Math.round(tdee + 400);
  }

  // Protein: 1.8g per kg bodyweight
  const proteinTarget = Math.round(user.weight * 1.8);
  // Fat: 25% of calories
  const fatTarget = Math.round((calorieTarget * 0.25) / 9);
  // Carbs: remaining calories
  const carbTarget = Math.round((calorieTarget - (proteinTarget * 4) - (fatTarget * 9)) / 4);

  return {
    calories: calorieTarget,
    carbs: carbTarget,
    protein: proteinTarget,
    fat: fatTarget
  };
}

export default function StatsMeters({ dailyLog, user, activePlan }: StatsMetersProps) {
  const defaultTargets = calculateDefaultTargets(user);

  // Targets from active diet plan or fall back to default computed targets
  const targets = {
    calories: activePlan ? activePlan.dailyCalorieTarget : defaultTargets.calories,
    carbs: activePlan ? activePlan.dailyCarbTarget : defaultTargets.carbs,
    protein: activePlan ? activePlan.dailyProteinTarget : defaultTargets.protein,
    fat: activePlan ? activePlan.dailyFatTarget : defaultTargets.fat,
  };

  const totals = {
    calories: dailyLog.totalCalories,
    carbs: dailyLog.totalCarbs,
    protein: dailyLog.totalProtein,
    fat: dailyLog.totalFat
  };

  const calPercent = Math.min(100, Math.round((totals.calories / targets.calories) * 100)) || 0;
  const carbPercent = Math.min(100, Math.round((totals.carbs / targets.carbs) * 100)) || 0;
  const proteinPercent = Math.min(100, Math.round((totals.protein / targets.protein) * 100)) || 0;
  const fatPercent = Math.min(100, Math.round((totals.fat / targets.fat) * 100)) || 0;

  const remainingCals = Math.max(0, targets.calories - totals.calories);
  const isOverCal = totals.calories > targets.calories;
  const bmiVal = (user.weight / ((user.height / 100) * (user.height / 100))).toFixed(1);

  // Clean activity level string
  const formatActivity = (level: string) => {
    switch (level.toLowerCase()) {
      case "sedentary": return "Sedentary";
      case "light": return "Lightly Active";
      case "moderate": return "Moderately Active";
      case "active": return "Active";
      case "very_active": return "Very Active";
      default: return level;
    }
  };

  return (
    <div id="stats-meters-container" className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Core Metrics Card - Sharp Slate and White Layout */}
      <div className="lg:col-span-4 bg-white border border-[#CBD5E1] p-6 flex flex-col justify-between rounded-none">
        <div>
          <h2 className="text-xs font-black uppercase tracking-[0.2em] text-[#94A3B8] mb-4">Core Metrics</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-[10px] uppercase font-bold text-[#64748B]">Height</p>
              <p className="text-2xl font-light text-[#0F172A]">{user.height} <span className="text-xs font-bold">cm</span></p>
            </div>
            <div>
              <p className="text-[10px] uppercase font-bold text-[#64748B]">Weight</p>
              <p className="text-2xl font-light text-[#0F172A]">{user.weight} <span className="text-xs font-bold">kg</span></p>
            </div>
            <div>
              <p className="text-[10px] uppercase font-bold text-[#64748B]">BMI</p>
              <p className="text-2xl font-light text-[#22C55E]">{bmiVal}</p>
            </div>
            <div>
              <p className="text-[10px] uppercase font-bold text-[#64748B]">Activity</p>
              <p className="text-xs font-bold text-[#0F172A] mt-1 leading-tight">{formatActivity(user.activityLevel)}</p>
            </div>
          </div>
        </div>
        <div className="h-1 w-full bg-[#F1F5F9] mt-6">
          <div 
            className="h-full bg-[#0F172A] transition-all duration-500" 
            style={{ width: `${Math.min(100, Math.max(15, (Number(bmiVal) / 40) * 100))}%` }}
          ></div>
        </div>
      </div>

      {/* Daily Nutrition Performance - Immersive Dark Layout */}
      <div className="lg:col-span-8 bg-[#0F172A] p-6 text-white grid grid-cols-1 sm:grid-cols-4 gap-6 relative overflow-hidden rounded-none border border-[#0F172A]">
        <div className="absolute top-0 right-0 w-32 h-32 bg-[#22C55E] opacity-10 translate-x-16 -translate-y-16 rotate-45 pointer-events-none"></div>
        
        <div className="sm:col-span-4 flex items-center justify-between">
          <h2 className="text-xs font-black uppercase tracking-[0.2em] text-[#475569]">Daily Nutrition Performance</h2>
          {isOverCal && (
            <span className="text-[10px] font-bold text-rose-400 bg-rose-950/40 border border-rose-900 px-2 py-0.5 uppercase tracking-wider flex items-center gap-1">
              <ShieldAlert className="h-3 w-3" /> Over Limit
            </span>
          )}
        </div>

        {/* Calories Column */}
        <div className="flex flex-col gap-2">
          <span className="text-3xl font-light">{totals.calories} <span className="text-xs text-slate-400">kcal</span></span>
          <span className="text-[10px] uppercase tracking-widest text-[#94A3B8]">Calories (Target: {targets.calories})</span>
          <div className="w-full h-1 bg-[#1E293B] mt-2">
            <div 
              className={`h-full transition-all duration-500 ${isOverCal ? 'bg-rose-500' : 'bg-[#22C55E]'}`} 
              style={{ width: `${calPercent}%` }}
            ></div>
          </div>
        </div>

        {/* Proteins Column */}
        <div className="flex flex-col gap-2">
          <span className="text-3xl font-light text-[#22C55E]">{totals.protein}g</span>
          <span className="text-[10px] uppercase tracking-widest text-[#94A3B8]">Proteins (Target: {targets.protein}g)</span>
          <div className="w-full h-1 bg-[#1E293B] mt-2">
            <div 
              className="h-full bg-[#22C55E] transition-all duration-500" 
              style={{ width: `${proteinPercent}%` }}
            ></div>
          </div>
        </div>

        {/* Carbohydrates Column */}
        <div className="flex flex-col gap-2">
          <span className="text-3xl font-light text-amber-400">{totals.carbs}g</span>
          <span className="text-[10px] uppercase tracking-widest text-[#94A3B8]">Carbs (Target: {targets.carbs}g)</span>
          <div className="w-full h-1 bg-[#1E293B] mt-2">
            <div 
              className="h-full bg-amber-400 transition-all duration-500" 
              style={{ width: `${carbPercent}%` }}
            ></div>
          </div>
        </div>

        {/* Fats Column */}
        <div className="flex flex-col gap-2">
          <span className="text-3xl font-light text-sky-400">{totals.fat}g</span>
          <span className="text-[10px] uppercase tracking-widest text-[#94A3B8]">Fats (Target: {targets.fat}g)</span>
          <div className="w-full h-1 bg-[#1E293B] mt-2">
            <div 
              className="h-full bg-sky-400 transition-all duration-500" 
              style={{ width: `${fatPercent}%` }}
            ></div>
          </div>
        </div>
      </div>
    </div>
  );
}
