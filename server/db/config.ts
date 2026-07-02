import fs from "fs";
import path from "path";

const DB_FILE = path.join(process.cwd(), "db.json");

// Define interfaces
export interface User {
  id: string;
  username: string;
  email: string;
  passwordHash: string;
  age: number;
  weight: number; // in kg
  height: number; // in cm
  gender: string;
  activityLevel: string; // sedentary, light, moderate, active, very_active
  goal: string; // lose_weight, maintain, gain_weight
  createdAt: string;
}

export interface FoodItem {
  id: string;
  name: string;
  calories: number; // per 100g
  carbohydrates: number; // per 100g
  proteins: number; // per 100g
  fats: number; // per 100g
}

export interface LoggedFood {
  id: string;
  name: string;
  grams: number;
  calories: number; // adjusted for grams
  carbohydrates: number; // adjusted for grams
  proteins: number; // adjusted for grams
  fats: number; // adjusted for grams
}

export interface Meal {
  id: string;
  name: string; // Breakfast, Lunch, Dinner, Snack
  foods: LoggedFood[];
}

export interface DailyLog {
  id: string;
  userId: string;
  date: string; // YYYY-MM-DD
  meals: Meal[];
  totalCalories: number;
  totalCarbs: number;
  totalProtein: number;
  totalFat: number;
}

export interface DietPlan {
  id: string;
  userId: string;
  title: string;
  description: string;
  goal: string;
  startDate: string;
  endDate: string;
  dailyCalorieTarget: number;
  dailyCarbTarget: number;
  dailyProteinTarget: number;
  dailyFatTarget: number;
  recommendedMeals: {
    name: string;
    description: string;
  }[];
}

export interface FoodRecommendation {
  name: string;
  grams: string;
}

export interface Suggestion {
  id: string;
  userId: string;
  userName: string;
  age: number;
  height: number;
  weight: number;
  bmi: string;
  suggestion: string; // Narration
  timing: string; // Best meal times
  walk: string; // Step suggestion
  foods: FoodRecommendation[];
  calorieIntake: number;
  carbohydrateNeeds: string;
  proteinNeeds: string;
  weightGain: number; // Targeted weight change weekly (kg) or target progress
  date: string; // Hindi locale string default or YYYY-MM-DD
}

// Initial food seed list
const DEFAULT_FOODS: FoodItem[] = [
  { id: "f1", name: "Chicken Breast", calories: 165, carbohydrates: 0, proteins: 31, fats: 3.6 },
  { id: "f2", name: "Brown Rice", calories: 111, carbohydrates: 23, proteins: 2.6, fats: 0.9 },
  { id: "f3", name: "Broccoli", calories: 34, carbohydrates: 7, proteins: 2.8, fats: 0.4 },
  { id: "f4", name: "Salmon Fillet", calories: 208, carbohydrates: 0, proteins: 20, fats: 13 },
  { id: "f5", name: "Whole Wheat Bread (1 slice)", calories: 80, carbohydrates: 15, proteins: 4, fats: 1 },
  { id: "f6", name: "Whole Egg (Large)", calories: 78, carbohydrates: 0.6, proteins: 6, fats: 5 },
  { id: "f7", name: "Banana (Medium)", calories: 105, carbohydrates: 27, proteins: 1.3, fats: 0.3 },
  { id: "f8", name: "Apple (Medium)", calories: 95, carbohydrates: 25, proteins: 0.5, fats: 0.3 },
  { id: "f9", name: "Oatmeal (1 cup cooked)", calories: 166, carbohydrates: 28, proteins: 6, fats: 4 },
  { id: "f10", name: "Avocado (Medium)", calories: 240, carbohydrates: 12, proteins: 3, fats: 22 },
  { id: "f11", name: "Greek Yogurt (Non-fat, 100g)", calories: 59, carbohydrates: 3.6, proteins: 10, fats: 0.4 },
  { id: "f12", name: "Almonds (28g / ~23 nuts)", calories: 164, carbohydrates: 6, proteins: 6, fats: 14 },
  { id: "f13", name: "Sweet Potato (Medium)", calories: 112, carbohydrates: 26, proteins: 2, fats: 0.1 },
  { id: "f14", name: "Spinach (Raw, 100g)", calories: 23, carbohydrates: 3.6, proteins: 2.9, fats: 0.4 },
  { id: "f15", name: "Quinoa (Cooked, 100g)", calories: 120, carbohydrates: 21, proteins: 4.4, fats: 1.9 },
  { id: "f16", name: "Olive Oil (1 tbsp)", calories: 119, carbohydrates: 0, proteins: 0, fats: 13.5 },
  { id: "f17", name: "Mixed Berries (100g)", calories: 50, carbohydrates: 12, proteins: 1, fats: 0.5 },
  { id: "f18", name: "Tofu (Firm, 100g)", calories: 144, carbohydrates: 2.8, proteins: 16, fats: 8 },
  { id: "f19", name: "Skimmed Milk (240ml)", calories: 90, carbohydrates: 12, proteins: 8, fats: 0 },
  { id: "f20", name: "Whey Protein (1 scoop)", calories: 120, carbohydrates: 3, proteins: 24, fats: 1.5 }
];

interface DatabaseSchema {
  users: User[];
  foods: FoodItem[];
  dailyLogs: DailyLog[];
  dietPlans: DietPlan[];
  suggestions: Suggestion[];
}

const emptyDb: DatabaseSchema = {
  users: [],
  foods: DEFAULT_FOODS,
  dailyLogs: [],
  dietPlans: [],
  suggestions: []
};

// Database class
class Database {
  private memoryDb: DatabaseSchema = JSON.parse(JSON.stringify(emptyDb));

  constructor() {
    this.load();
  }

  private load() {
    try {
      if (fs.existsSync(DB_FILE)) {
        const raw = fs.readFileSync(DB_FILE, "utf-8").trim();
        if (!raw) {
          throw new Error("Database file is empty");
        }
        const parsed = JSON.parse(raw);
        this.memoryDb = {
          users: parsed.users || [],
          foods: parsed.foods?.length ? parsed.foods : DEFAULT_FOODS,
          dailyLogs: parsed.dailyLogs || [],
          dietPlans: parsed.dietPlans || [],
          suggestions: parsed.suggestions || []
        };
      } else {
        this.memoryDb = JSON.parse(JSON.stringify(emptyDb));
        this.save();
      }
    } catch (e) {
      console.error("Failed to load database. Re-initializing valid structure:", e);
      this.memoryDb = JSON.parse(JSON.stringify(emptyDb));
      this.save(); // Heal the file
    }
  }

  private save() {
    try {
      fs.writeFileSync(DB_FILE, JSON.stringify(this.memoryDb, null, 2), "utf-8");
    } catch (e) {
      console.error("Failed to save database file:", e);
    }
  }

  // Users CRUD
  getUsers(): User[] {
    this.load();
    return this.memoryDb.users;
  }

  getUserById(id: string): User | undefined {
    this.load();
    return this.memoryDb.users.find(u => u.id === id);
  }

  getUserByEmail(email: string): User | undefined {
    this.load();
    return this.memoryDb.users.find(u => u.email.toLowerCase() === email.toLowerCase());
  }

  createUser(user: Omit<User, "id" | "createdAt">): User {
    this.load();
    const newUser: User = {
      ...user,
      id: "u_" + Math.random().toString(36).substring(2, 9),
      createdAt: new Date().toISOString()
    };
    this.memoryDb.users.push(newUser);
    this.save();
    return newUser;
  }

  updateUser(id: string, updates: Partial<Omit<User, "id" | "email" | "passwordHash" | "createdAt">>): User | undefined {
    this.load();
    const idx = this.memoryDb.users.findIndex(u => u.id === id);
    if (idx === -1) return undefined;
    this.memoryDb.users[idx] = {
      ...this.memoryDb.users[idx],
      ...updates
    };
    this.save();
    return this.memoryDb.users[idx];
  }

  // Foods CRUD
  getFoods(): FoodItem[] {
    this.load();
    return this.memoryDb.foods;
  }

  createFood(food: Omit<FoodItem, "id">): FoodItem {
    this.load();
    const newFood: FoodItem = {
      ...food,
      id: "f_" + Math.random().toString(36).substring(2, 9)
    };
    this.memoryDb.foods.push(newFood);
    this.save();
    return newFood;
  }

  // Daily Logs CRUD
  getLogs(userId: string): DailyLog[] {
    this.load();
    return this.memoryDb.dailyLogs.filter(log => log.userId === userId);
  }

  getLogByDate(userId: string, date: string): DailyLog | undefined {
    this.load();
    return this.memoryDb.dailyLogs.find(log => log.userId === userId && log.date === date);
  }

  createOrUpdateLog(userId: string, date: string, meals: Meal[]): DailyLog {
    this.load();
    
    // Recalculate totals
    let totalCalories = 0;
    let totalCarbs = 0;
    let totalProtein = 0;
    let totalFat = 0;

    meals.forEach(m => {
      m.foods.forEach(f => {
        totalCalories += f.calories;
        totalCarbs += f.carbohydrates;
        totalProtein += f.proteins;
        totalFat += f.fats;
      });
    });

    // Round nutrition variables
    totalCalories = Math.round(totalCalories);
    totalCarbs = Math.round(totalCarbs * 10) / 10;
    totalProtein = Math.round(totalProtein * 10) / 10;
    totalFat = Math.round(totalFat * 10) / 10;

    const existingIdx = this.memoryDb.dailyLogs.findIndex(log => log.userId === userId && log.date === date);

    if (existingIdx !== -1) {
      const updatedLog: DailyLog = {
        ...this.memoryDb.dailyLogs[existingIdx],
        meals,
        totalCalories,
        totalCarbs,
        totalProtein,
        totalFat
      };
      this.memoryDb.dailyLogs[existingIdx] = updatedLog;
      this.save();
      return updatedLog;
    } else {
      const newLog: DailyLog = {
        id: "l_" + Math.random().toString(36).substring(2, 9),
        userId,
        date,
        meals,
        totalCalories,
        totalCarbs,
        totalProtein,
        totalFat
      };
      this.memoryDb.dailyLogs.push(newLog);
      this.save();
      return newLog;
    }
  }

  // Diet Plans CRUD
  getDietPlans(userId: string): DietPlan[] {
    this.load();
    return this.memoryDb.dietPlans.filter(p => p.userId === userId);
  }

  createDietPlan(userId: string, plan: Omit<DietPlan, "id" | "userId">): DietPlan {
    this.load();
    const newPlan: DietPlan = {
      ...plan,
      id: "dp_" + Math.random().toString(36).substring(2, 9),
      userId
    };
    this.memoryDb.dietPlans.push(newPlan);
    this.save();
    return newPlan;
  }

  deleteDietPlan(userId: string, planId: string): boolean {
    this.load();
    const initialLen = this.memoryDb.dietPlans.length;
    this.memoryDb.dietPlans = this.memoryDb.dietPlans.filter(p => !(p.userId === userId && p.id === planId));
    if (this.memoryDb.dietPlans.length < initialLen) {
      this.save();
      return true;
    }
    return false;
  }

  // Suggestions CRUD
  getSuggestions(userId: string): Suggestion[] {
    this.load();
    return this.memoryDb.suggestions.filter(s => s.userId === userId);
  }

  createSuggestion(userId: string, suggestion: Omit<Suggestion, "id" | "userId">): Suggestion {
    this.load();
    const newSuggestion: Suggestion = {
      ...suggestion,
      id: "s_" + Math.random().toString(36).substring(2, 9),
      userId
    };
    this.memoryDb.suggestions.push(newSuggestion);
    this.save();
    return newSuggestion;
  }
}

export const db = new Database();
