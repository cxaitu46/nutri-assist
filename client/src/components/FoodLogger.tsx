import React, { useState, useEffect } from "react";
import { 
  Plus, 
  Trash2, 
  Search, 
  Calendar, 
  ChevronLeft, 
  ChevronRight, 
  BookOpen, 
  X,
  PlusCircle
} from "lucide-react";
import { DailyLog, FoodItem, Meal, LoggedFood } from "../types";

interface FoodLoggerProps {
  token: string;
  initialDate: string;
  onLogUpdated: (log: DailyLog) => void;
}

export default function FoodLogger({ token, initialDate, onLogUpdated }: FoodLoggerProps) {
  const [currentDate, setCurrentDate] = useState(initialDate);
  const [dailyLog, setDailyLog] = useState<DailyLog | null>(null);
  const [masterFoods, setMasterFoods] = useState<FoodItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Search & add UI state
  const [activeMealId, setActiveMealId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFood, setSelectedFood] = useState<FoodItem | null>(null);
  const [servingGrams, setServingGrams] = useState(100);

  // New custom food state
  const [isAddingCustomFood, setIsAddingCustomFood] = useState(false);
  const [customFoodName, setCustomFoodName] = useState("");
  const [customFoodCals, setCustomFoodCals] = useState<number | "">("");
  const [customFoodCarbs, setCustomFoodCarbs] = useState<number | "">("");
  const [customFoodProtein, setCustomFoodProtein] = useState<number | "">("");
  const [customFoodFat, setCustomFoodFat] = useState<number | "">("");
  const [customFoodError, setCustomFoodError] = useState("");

  // Fetch daily log
  useEffect(() => {
    fetchDailyLog(currentDate);
  }, [currentDate]);

  // Fetch master food list once
  useEffect(() => {
    fetchMasterFoods();
  }, []);

  const fetchDailyLog = async (dateStr: string) => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch(`/api/nutrition/log?date=${dateStr}`, {
        headers: {
          "Authorization": `Bearer ${token}`
        }
      });
      if (!response.ok) {
        throw new Error("Failed to load daily log");
      }
      const data = await response.json();
      setDailyLog(data);
      onLogUpdated(data);
    } catch (err: any) {
      setError(err.message || "Something went wrong fetching logs.");
    } finally {
      setLoading(false);
    }
  };

  const fetchMasterFoods = async () => {
    try {
      const response = await fetch("/api/nutrition/foods", {
        headers: {
          "Authorization": `Bearer ${token}`
        }
      });
      if (response.ok) {
        const data = await response.json();
        setMasterFoods(data);
      }
    } catch (err) {
      console.error("Error loading foods:", err);
    }
  };

  const saveDailyLog = async (updatedMeals: Meal[]) => {
    try {
      const response = await fetch("/api/nutrition/log", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          date: currentDate,
          meals: updatedMeals
        })
      });

      if (!response.ok) {
        throw new Error("Failed to sync log with server");
      }
      const data = await response.json();
      setDailyLog(data);
      onLogUpdated(data);
    } catch (err: any) {
      setError(err.message || "Failed to save daily log.");
    }
  };

  const handlePrevDay = () => {
    const d = new Date(currentDate);
    d.setDate(d.getDate() - 1);
    setCurrentDate(d.toISOString().split("T")[0]);
  };

  const handleNextDay = () => {
    const d = new Date(currentDate);
    d.setDate(d.getDate() + 1);
    setCurrentDate(d.toISOString().split("T")[0]);
  };

  const handleAddFoodClick = (mealId: string) => {
    setActiveMealId(mealId);
    setSearchQuery("");
    setSelectedFood(null);
    setServingGrams(100);
    setIsAddingCustomFood(false);
  };

  const handleSelectFood = (food: FoodItem) => {
    setSelectedFood(food);
    setServingGrams(100);
  };

  const handleLogFoodSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dailyLog || !activeMealId || !selectedFood) return;

    const ratio = servingGrams / 100;
    const newLoggedFood: LoggedFood = {
      id: "lf_" + Math.random().toString(36).substring(2, 9),
      name: selectedFood.name,
      grams: servingGrams,
      calories: Math.round(selectedFood.calories * ratio),
      carbohydrates: Math.round(selectedFood.carbohydrates * ratio * 10) / 10,
      proteins: Math.round(selectedFood.proteins * ratio * 10) / 10,
      fats: Math.round(selectedFood.fats * ratio * 10) / 10
    };

    const updatedMeals = dailyLog.meals.map((meal) => {
      if (meal.id === activeMealId) {
        return {
          ...meal,
          foods: [...meal.foods, newLoggedFood]
        };
      }
      return meal;
    });

    saveDailyLog(updatedMeals);
    setActiveMealId(null);
  };

  const handleRemoveFood = (mealId: string, loggedFoodId: string) => {
    if (!dailyLog) return;

    const updatedMeals = dailyLog.meals.map((meal) => {
      if (meal.id === mealId) {
        return {
          ...meal,
          foods: meal.foods.filter(f => f.id !== loggedFoodId)
        };
      }
      return meal;
    });

    saveDailyLog(updatedMeals);
  };

  const handleCreateCustomFood = async (e: React.FormEvent) => {
    e.preventDefault();
    setCustomFoodError("");

    if (!customFoodName || customFoodCals === "" || customFoodCarbs === "" || customFoodProtein === "" || customFoodFat === "") {
      setCustomFoodError("Please fill out all nutrition details");
      return;
    }

    try {
      const response = await fetch("/api/nutrition/foods", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          name: customFoodName,
          calories: Number(customFoodCals),
          carbohydrates: Number(customFoodCarbs),
          proteins: Number(customFoodProtein),
          fats: Number(customFoodFat)
        })
      });

      if (!response.ok) {
        throw new Error("Failed to register custom food");
      }

      const createdFood = await response.json();
      setMasterFoods((prev) => [...prev, createdFood]);
      setSelectedFood(createdFood);
      setIsAddingCustomFood(false);

      // Clear fields
      setCustomFoodName("");
      setCustomFoodCals("");
      setCustomFoodCarbs("");
      setCustomFoodProtein("");
      setCustomFoodFat("");
    } catch (err: any) {
      setCustomFoodError(err.message || "Failed to save food definition");
    }
  };

  const filteredFoods = searchQuery
    ? masterFoods.filter(f => f.name.toLowerCase().includes(searchQuery.toLowerCase()))
    : masterFoods.slice(0, 6);

  if (loading && !dailyLog) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-6 w-6 animate-spin rounded-none border-2 border-slate-200 border-t-[#0F172A]"></div>
      </div>
    );
  }

  return (
    <div id="food-logger-section" className="space-y-6">
      {/* Date Navigator Header - Flat Geometric Bar */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between bg-white p-4 border border-[#CBD5E1] rounded-none">
        <div className="flex items-center gap-2">
          <button
            onClick={handlePrevDay}
            className="flex h-10 w-10 items-center justify-center rounded-none border border-[#CBD5E1] text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          
          <div className="relative flex items-center">
            <Calendar className="absolute left-3 h-4 w-4 text-slate-400 pointer-events-none" />
            <input
              type="date"
              value={currentDate}
              onChange={(e) => setCurrentDate(e.target.value)}
              className="pl-9 pr-4 py-2 border border-[#CBD5E1] rounded-none text-xs font-bold uppercase tracking-wider text-slate-800 bg-slate-50/50 hover:bg-slate-50 focus:outline-none focus:border-[#0F172A] cursor-pointer"
            />
          </div>

          <button
            onClick={handleNextDay}
            className="flex h-10 w-10 items-center justify-center rounded-none border border-[#CBD5E1] text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>

        <div className="text-right">
          <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#94A3B8]">Logged Food Energy</p>
          <p className="text-xl font-light text-[#0F172A] mt-1">
            {dailyLog?.totalCalories || 0} <span className="text-xs font-bold">kcal total today</span>
          </p>
        </div>
      </div>

      {error && (
        <div className="rounded-none bg-rose-50 border border-rose-200 p-4 text-xs font-semibold uppercase tracking-wider text-rose-700">
          {error}
        </div>
      )}

      {/* Main Meal Logger Panels */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {dailyLog?.meals.map((meal) => (
          <div key={meal.id} id={`meal-card-${meal.id}`} className="bg-white border border-[#CBD5E1] p-6 rounded-none flex flex-col justify-between h-fit">
            <div>
              <div className="flex items-center justify-between border-b border-[#CBD5E1] pb-3 mb-4">
                <div>
                  <h3 className="text-xs font-black uppercase tracking-[0.15em] text-[#0F172A]">{meal.name}</h3>
                  <p className="text-[10px] uppercase font-bold text-[#64748B] mt-1">
                    {meal.foods.length} items logged
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-xl font-light text-[#0F172A]">
                    {meal.foods.reduce((acc, curr) => acc + curr.calories, 0)}
                  </span>
                  <span className="text-[10px] uppercase font-bold text-slate-400 ml-1">kcal</span>
                </div>
              </div>

              {/* Logged Foods List */}
              {meal.foods.length === 0 ? (
                <div className="py-8 text-center bg-slate-50 border border-dashed border-[#CBD5E1] rounded-none mb-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">No entries logged yet</p>
                </div>
              ) : (
                <div className="space-y-2 mb-4">
                  {meal.foods.map((food) => (
                    <div key={food.id} className="flex items-center justify-between p-3 rounded-none bg-slate-50 hover:bg-slate-100/70 transition-all border border-[#CBD5E1]">
                      <div className="flex-grow min-w-0 pr-2">
                        <p className="text-xs font-bold text-[#0F172A] truncate">{food.name}</p>
                        <p className="text-[10px] font-mono text-[#64748B] mt-0.5">
                          {food.grams}g • P: {food.proteins}g • C: {food.carbohydrates}g • F: {food.fats}g
                        </p>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <span className="text-xs font-mono font-bold text-[#0F172A]">{food.calories} kcal</span>
                        <button
                          onClick={() => handleRemoveFood(meal.id, food.id)}
                          className="text-slate-400 hover:text-rose-600 p-1 bg-white hover:bg-rose-50 border border-[#CBD5E1] hover:border-rose-200 transition-colors rounded-none cursor-pointer"
                          title="Delete entry"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Quick Add Food Button */}
            <button
              onClick={() => handleAddFoodClick(meal.id)}
              className="w-full mt-2 flex items-center justify-center gap-2 py-2 px-4 rounded-none border border-dashed border-[#CBD5E1] text-xs font-bold uppercase tracking-wider text-slate-600 hover:text-[#22C55E] hover:border-[#22C55E] hover:bg-[#22C55E]/5 transition-all cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              Add Food to {meal.name}
            </button>
          </div>
        ))}
      </div>

      {/* Modal Overlay for Adding Foods */}
      {activeMealId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4">
          <div className="w-full max-w-lg rounded-none border border-[#CBD5E1] bg-white p-6 shadow-none animate-in fade-in-50 duration-150">
            <div className="flex items-center justify-between border-b border-[#CBD5E1] pb-4 mb-4">
              <div>
                <h3 className="text-xs font-black uppercase tracking-[0.2em] text-[#0F172A]">
                  Log Food: <span className="text-[#22C55E]">
                    {dailyLog?.meals.find(m => m.id === activeMealId)?.name}
                  </span>
                </h3>
                <p className="text-[10px] uppercase font-bold text-slate-400 mt-1">Search database or record custom foods</p>
              </div>
              <button
                onClick={() => setActiveMealId(null)}
                className="border border-[#CBD5E1] p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors rounded-none cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {!isAddingCustomFood ? (
              <div className="space-y-4">
                {/* Search Bar */}
                <div className="relative">
                  <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search foods (e.g. Chicken, Rice)..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 border border-[#CBD5E1] rounded-none text-xs font-semibold focus:outline-none focus:border-[#0F172A]"
                  />
                </div>

                {/* Selected Food details and portion size logging */}
                {selectedFood ? (
                  <form onSubmit={handleLogFoodSubmit} className="rounded-none border border-[#CBD5E1] bg-slate-50/50 p-4 space-y-4">
                    <div className="flex items-center justify-between border-b border-[#CBD5E1] pb-3">
                      <div>
                        <p className="text-xs font-bold text-[#0F172A]">{selectedFood.name}</p>
                        <p className="text-[10px] text-slate-400 font-mono mt-1">Per 100g: {selectedFood.calories} kcal</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSelectedFood(null)}
                        className="text-[10px] uppercase font-bold text-slate-500 hover:text-slate-800"
                      >
                        Change Food
                      </button>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label className="block text-[10px] uppercase font-bold text-[#64748B] mb-1.5">Portion Size (grams)</label>
                        <input
                          type="number"
                          min="1"
                          max="2000"
                          value={servingGrams}
                          onChange={(e) => setServingGrams(Math.max(1, Number(e.target.value)))}
                          className="w-full px-3 py-1.5 border border-[#CBD5E1] rounded-none text-xs font-bold text-slate-800 focus:outline-none focus:border-[#0F172A]"
                          required
                        />
                      </div>
                      <div className="bg-white rounded-none border border-[#CBD5E1] p-2.5 flex flex-col justify-center">
                        <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Calculated energy</p>
                        <p className="text-lg font-light text-[#22C55E] mt-0.5">
                          {Math.round(selectedFood.calories * (servingGrams / 100))} <span className="text-xs font-bold">kcal</span>
                        </p>
                        <p className="text-[10px] text-slate-400 font-mono mt-0.5">
                          P: {Math.round(selectedFood.proteins * (servingGrams / 100) * 10) / 10}g • 
                          C: {Math.round(selectedFood.carbohydrates * (servingGrams / 100) * 10) / 10}g • 
                          F: {Math.round(selectedFood.fats * (servingGrams / 100) * 10) / 10}g
                        </p>
                      </div>
                    </div>

                    <div className="flex gap-3 pt-2">
                      <button
                        type="button"
                        onClick={() => setActiveMealId(null)}
                        className="flex-1 py-2 border border-[#CBD5E1] text-slate-600 rounded-none text-xs font-bold uppercase tracking-wider hover:bg-slate-50 cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="flex-1 py-2 bg-[#0F172A] hover:bg-slate-800 text-white rounded-none text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
                      >
                        Add to Meal
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="space-y-3">
                    <p className="text-[10px] font-black uppercase tracking-[0.15em] text-[#94A3B8] mb-1">Search Results</p>
                    
                    <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                      {filteredFoods.map((food) => (
                        <button
                          key={food.id}
                          onClick={() => handleSelectFood(food)}
                          className="w-full flex items-center justify-between p-2.5 rounded-none text-left bg-slate-50 hover:bg-slate-100 hover:border-[#CBD5E1] border border-[#CBD5E1] transition-all cursor-pointer"
                        >
                          <div>
                            <p className="text-xs font-bold text-slate-800">{food.name}</p>
                            <p className="text-[10px] text-slate-400 font-mono mt-0.5">
                              Proteins: {food.proteins}g • Carbs: {food.carbohydrates}g • Fats: {food.fats}g
                            </p>
                          </div>
                          <span className="text-xs font-mono font-bold text-slate-600 shrink-0">{food.calories} kcal/100g</span>
                        </button>
                      ))}

                      {filteredFoods.length === 0 && (
                        <div className="py-6 text-center text-slate-400 text-xs font-medium uppercase tracking-wider">
                          No matching food found in database.
                        </div>
                      )}
                    </div>

                    {/* Button to show custom food form */}
                    <button
                      onClick={() => setIsAddingCustomFood(true)}
                      className="w-full mt-3 py-2 border border-dashed border-[#CBD5E1] text-[#0F172A] bg-slate-50 hover:bg-slate-100 rounded-none text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <PlusCircle className="h-4 w-4" />
                      Add custom food item definition
                    </button>
                  </div>
                )}
              </div>
            ) : (
              /* Custom Food Creator Form */
              <form onSubmit={handleCreateCustomFood} className="space-y-4">
                <div className="bg-slate-50 rounded-none p-3 border border-[#CBD5E1] flex gap-2.5 items-start">
                  <BookOpen className="h-5 w-5 text-slate-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-[11px] font-bold uppercase text-[#0F172A]">Add Food Definition</p>
                    <p className="text-[10px] text-[#64748B] font-medium leading-relaxed mt-0.5">
                      Define nutrition specs per 100g. Once added, this item will be saved in your database for future search.
                    </p>
                  </div>
                </div>

                {customFoodError && (
                  <p className="text-xs font-medium text-rose-600 bg-rose-50 p-2 rounded-none border border-rose-100">{customFoodError}</p>
                )}

                <div className="space-y-3.5">
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-[#64748B] mb-1">Food Name</label>
                    <input
                      type="text"
                      placeholder="e.g. Dry Roasted Peanut Butter"
                      value={customFoodName}
                      onChange={(e) => setCustomFoodName(e.target.value)}
                      className="w-full px-3 py-2 border border-[#CBD5E1] rounded-none text-xs focus:outline-none focus:border-[#0F172A]"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] uppercase font-bold text-[#64748B] mb-1">Calories (kcal / 100g)</label>
                      <input
                        type="number"
                        placeholder="e.g. 588"
                        value={customFoodCals}
                        onChange={(e) => setCustomFoodCals(e.target.value !== "" ? Number(e.target.value) : "")}
                        className="w-full px-3 py-2 border border-[#CBD5E1] rounded-none text-xs focus:outline-none focus:border-[#0F172A]"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase font-bold text-[#64748B] mb-1">Proteins (g / 100g)</label>
                      <input
                        type="number"
                        step="0.1"
                        placeholder="e.g. 25"
                        value={customFoodProtein}
                        onChange={(e) => setCustomFoodProtein(e.target.value !== "" ? Number(e.target.value) : "")}
                        className="w-full px-3 py-2 border border-[#CBD5E1] rounded-none text-xs focus:outline-none focus:border-[#0F172A]"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase font-bold text-[#64748B] mb-1">Carbohydrates (g / 100g)</label>
                      <input
                        type="number"
                        step="0.1"
                        placeholder="e.g. 20"
                        value={customFoodCarbs}
                        onChange={(e) => setCustomFoodCarbs(e.target.value !== "" ? Number(e.target.value) : "")}
                        className="w-full px-3 py-2 border border-[#CBD5E1] rounded-none text-xs focus:outline-none focus:border-[#0F172A]"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase font-bold text-[#64748B] mb-1">Fats (g / 100g)</label>
                      <input
                        type="number"
                        step="0.1"
                        placeholder="e.g. 50"
                        value={customFoodFat}
                        onChange={(e) => setCustomFoodFat(e.target.value !== "" ? Number(e.target.value) : "")}
                        className="w-full px-3 py-2 border border-[#CBD5E1] rounded-none text-xs focus:outline-none focus:border-[#0F172A]"
                        required
                      />
                    </div>
                  </div>
                </div>

                <div className="flex gap-3 pt-3">
                  <button
                    type="button"
                    onClick={() => setIsAddingCustomFood(false)}
                    className="flex-1 py-2 border border-[#CBD5E1] text-slate-600 rounded-none text-xs font-bold uppercase tracking-wider hover:bg-slate-50 cursor-pointer"
                  >
                    Back to Search
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2 bg-[#0F172A] hover:bg-slate-800 text-white rounded-none text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
                  >
                    Create and Select
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
