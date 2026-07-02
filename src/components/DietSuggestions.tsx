import { useState, useEffect } from "react";
import { 
  Sparkles, 
  Calendar, 
  Flame, 
  Activity, 
  Clock, 
  Compass, 
  Dumbbell,
  UserCheck
} from "lucide-react";
import { Suggestion, User } from "../types";

interface DietSuggestionsProps {
  token: string;
  user: User;
  onSuggestionApplied: (suggestion: Suggestion) => void;
}

export default function DietSuggestions({ token, user, onSuggestionApplied }: DietSuggestionsProps) {
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [generating, setGenerating] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    fetchSuggestions();
  }, []);

  const fetchSuggestions = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/nutrition/suggestions", {
        headers: {
          "Authorization": `Bearer ${token}`
        }
      });
      if (!response.ok) {
        throw new Error("Failed to load historical recommendations");
      }
      const data = await response.json();
      setSuggestions(data);
      if (data.length > 0) {
        setExpandedId(data[0].id); // Expand the newest suggestion by default
      }
    } catch (err: any) {
      setError(err.message || "Failed to load advice history.");
    } finally {
      setLoading(false);
    }
  };

  const handleGenerate = async () => {
    setGenerating(true);
    setError("");
    try {
      const response = await fetch("/api/nutrition/suggestions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error("Failed to process biometrics. Check console logs.");
      }

      const data = await response.json();
      setSuggestions((prev) => [data, ...prev]);
      setExpandedId(data.id);
    } catch (err: any) {
      setError(err.message || "Could not generate recommendations. Please try again.");
    } finally {
      setGenerating(false);
    }
  };

  const activeSuggestion = suggestions.find((s) => s.id === expandedId);

  return (
    <div id="diet-suggestions-section" className="space-y-6">
      {/* Intro Panel & Action button - Immersive Dark Layout */}
      <div className="bg-[#0F172A] border border-[#0F172A] p-6 text-white shadow-none flex flex-col md:flex-row justify-between items-start md:items-center gap-6 relative overflow-hidden rounded-none">
        <div className="absolute top-0 right-0 w-32 h-32 bg-[#22C55E] opacity-10 translate-x-16 -translate-y-16 rotate-45 pointer-events-none"></div>
        <div className="space-y-2 text-left relative z-10">
          <div className="inline-flex items-center gap-1.5 rounded-none bg-emerald-500/20 px-2.5 py-1 text-[10px] font-black uppercase tracking-[0.15em] text-emerald-400">
            <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
            <span>Nutritional Analysis Active</span>
          </div>
          <h2 className="text-xl font-light tracking-tight text-white uppercase tracking-[0.05em]">Personalized Diet & Advice</h2>
          <p className="text-slate-300 text-xs max-w-xl font-normal leading-relaxed">
            Evaluate your biometrics (Age: {user.age}, Weight: {user.weight} kg, Height: {user.height} cm, Goal: <span className="capitalize">{user.goal.replace("_", " ")}</span>) to produce custom dietary guidelines.
          </p>
        </div>

        <button
          onClick={handleGenerate}
          disabled={generating}
          className="w-full md:w-auto shrink-0 px-5 py-2.5 rounded-none bg-[#22C55E] text-white text-xs font-bold uppercase tracking-wider hover:bg-emerald-600 active:bg-emerald-700 transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {generating ? (
            <>
              <div className="h-4 w-4 animate-spin rounded-none border-2 border-white border-t-transparent"></div>
              <span>Analyzing Biometrics...</span>
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4 text-white" />
              <span>Generate Personalized Plan</span>
            </>
          )}
        </button>
      </div>

      {error && (
        <div className="rounded-none bg-rose-50 border border-rose-200 p-4 text-xs font-semibold uppercase tracking-wider text-rose-700">
          {error}
        </div>
      )}

      {loading && suggestions.length === 0 ? (
        <div className="flex h-48 items-center justify-center">
          <div className="h-6 w-6 animate-spin rounded-none border-2 border-slate-200 border-t-[#0F172A]"></div>
        </div>
      ) : suggestions.length === 0 ? (
        <div className="bg-white border border-[#CBD5E1] p-12 text-center rounded-none shadow-none">
          <Sparkles className="mx-auto h-12 w-12 text-slate-300 mb-4" />
          <h3 className="text-xs font-black uppercase tracking-[0.2em] text-[#0F172A]">No recommendations generated yet</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto mt-2 mb-6 font-normal">
            Click the "Generate Personalized Plan" button above to analyze your profile and construct your initial custom diet strategy.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-4">
          {/* History Sidebar */}
          <div className="lg:col-span-1 space-y-3">
            <h3 className="text-xs font-black uppercase tracking-[0.2em] text-[#94A3B8] flex items-center gap-1.5 px-1">
              <Calendar className="h-3.5 w-3.5" />
              Advice History
            </h3>
            
            <div className="space-y-2 max-h-[500px] overflow-y-auto pr-1">
              {suggestions.map((s, index) => {
                const isSelected = expandedId === s.id;
                return (
                  <button
                    key={s.id}
                    onClick={() => setExpandedId(s.id)}
                    className={`w-full text-left p-3.5 rounded-none border transition-all flex items-center justify-between cursor-pointer ${
                      isSelected
                        ? "border-[#0F172A] bg-[#F8FAFC] text-[#0F172A] font-bold"
                        : "border-[#CBD5E1] bg-white text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider">
                        {index === 0 ? "Latest Strategy" : `Strategy #${suggestions.length - index}`}
                      </p>
                      <p className="text-[10px] text-slate-400 mt-1 font-mono">{s.date}</p>
                    </div>
                    <ChevronRight className={`h-4 w-4 shrink-0 ${isSelected ? "text-[#0F172A]" : "text-slate-400"}`} />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Expanded Advice View */}
          <div className="lg:col-span-3">
            {activeSuggestion && (
              <div id={`suggestion-details-${activeSuggestion.id}`} className="bg-white border border-[#CBD5E1] rounded-none overflow-hidden">
                {/* Advice Header */}
                <div className="border-b border-[#CBD5E1] bg-slate-50/60 p-6 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                  <div>
                    <span className="text-[10px] font-mono font-bold text-slate-700 bg-slate-200/60 border border-slate-300 px-2 py-0.5 uppercase tracking-wider">
                      Strategy Created {activeSuggestion.date}
                    </span>
                    <h3 className="text-sm font-black uppercase tracking-[0.15em] text-[#0F172A] mt-3">
                      Personalized Nutrition Report
                    </h3>
                  </div>

                  <button
                    onClick={() => onSuggestionApplied(activeSuggestion)}
                    className="px-4 py-2 bg-[#0F172A] hover:bg-slate-800 text-white rounded-none text-xs font-bold uppercase tracking-wider transition-colors flex items-center gap-1.5 cursor-pointer shrink-0"
                  >
                    <UserCheck className="h-3.5 w-3.5" />
                    Apply Targets
                  </button>
                </div>

                {/* Content body */}
                <div className="p-6 space-y-6">
                  {/* Summary / Narration */}
                  <div className="bg-slate-50 border border-[#CBD5E1] rounded-none p-5">
                    <h4 className="text-xs font-black uppercase tracking-[0.2em] text-[#0F172A] mb-3 flex items-center gap-1.5">
                      <Sparkles className="h-4 w-4 text-[#22C55E]" />
                      Metabolic Outlook Summary
                    </h4>
                    <p className="text-xs text-slate-600 leading-relaxed font-normal">
                      {activeSuggestion.suggestion}
                    </p>
                  </div>

                  {/* Grid layout for Targets and Timing */}
                  <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
                    {/* Calories Recommendation */}
                    <div className="border border-[#CBD5E1] rounded-none p-4 flex flex-col justify-between">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] uppercase font-bold text-[#64748B]">Daily Energy</span>
                        <Flame className="h-4 w-4 text-amber-500" />
                      </div>
                      <p className="text-2xl font-light text-[#0F172A] mt-2">
                        {activeSuggestion.calorieIntake} <span className="text-xs font-bold">kcal</span>
                      </p>
                      <p className="text-[10px] text-slate-400 mt-1 font-medium uppercase tracking-wider">Target intake budget</p>
                    </div>

                    {/* Macronutrients */}
                    <div className="border border-[#CBD5E1] rounded-none p-4 flex flex-col justify-between">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] uppercase font-bold text-[#64748B]">Protein Needs</span>
                        <Dumbbell className="h-4 w-4 text-[#22C55E]" />
                      </div>
                      <p className="text-2xl font-light text-[#0F172A] mt-2">
                        {activeSuggestion.proteinNeeds}
                      </p>
                      <p className="text-[10px] text-slate-400 mt-1 font-medium uppercase tracking-wider">Carb budget: {activeSuggestion.carbohydrateNeeds}</p>
                    </div>

                    {/* Goal Progress Target */}
                    <div className="border border-[#CBD5E1] rounded-none p-4 flex flex-col justify-between">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] uppercase font-bold text-[#64748B]">Weekly Pace</span>
                        <Activity className="h-4 w-4 text-sky-500" />
                      </div>
                      <p className="text-2xl font-light text-[#0F172A] mt-2">
                        {activeSuggestion.weightGain > 0 ? `+${activeSuggestion.weightGain}` : activeSuggestion.weightGain} kg
                      </p>
                      <p className="text-[10px] text-slate-400 mt-1 font-medium uppercase tracking-wider">Weekly target weight delta</p>
                    </div>
                  </div>

                  {/* Curated foods */}
                  <div>
                    <h4 className="text-xs font-black uppercase tracking-[0.2em] text-[#0F172A] mb-3 flex items-center gap-1.5">
                      <Compass className="h-4 w-4 text-[#22C55E]" />
                      Highly Recommended Foods
                    </h4>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-4">
                      {activeSuggestion.foods.map((food, i) => (
                        <div key={i} className="p-3 bg-slate-50 border border-[#CBD5E1] rounded-none text-center">
                          <p className="text-xs font-bold text-[#0F172A] truncate">{food.name}</p>
                          <p className="text-[10px] font-mono text-[#64748B] mt-1.5 uppercase tracking-wider">
                            Portion: {food.grams}g
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Schedule Pacing & Cardio guides */}
                  <div className="grid grid-cols-1 gap-5 md:grid-cols-2 border-t border-[#CBD5E1] pt-5">
                    <div className="space-y-2">
                      <h4 className="text-[10px] uppercase font-bold tracking-wider text-[#0F172A] flex items-center gap-1.5">
                        <Clock className="h-4 w-4 text-slate-400" />
                        Pacing & Timing Advice
                      </h4>
                      <p className="text-xs text-slate-500 leading-relaxed font-normal bg-slate-50 p-3.5 border border-[#CBD5E1] rounded-none">
                        {activeSuggestion.timing}
                      </p>
                    </div>

                    <div className="space-y-2">
                      <h4 className="text-[10px] uppercase font-bold tracking-wider text-[#0F172A] flex items-center gap-1.5">
                        <Activity className="h-4 w-4 text-slate-400" />
                        Cardio & Activity Target
                      </h4>
                      <p className="text-xs text-slate-500 leading-relaxed font-normal bg-slate-50 p-3.5 border border-[#CBD5E1] rounded-none">
                        {activeSuggestion.walk}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

const ChevronRight = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2.5" stroke="currentColor" className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
  </svg>
);
