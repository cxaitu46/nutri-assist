export interface User {
  id: string;
  username: string;
  email: string;
  age: number;
  weight: number;
  height: number;
  gender: string;
  activityLevel: string;
  goal: string;
  createdAt: string;
}

export interface FoodItem {
  id: string;
  name: string;
  calories: number; // per 100g
  carbohydrates: number;
  proteins: number;
  fats: number;
}

export interface LoggedFood {
  id: string;
  name: string;
  grams: number;
  calories: number;
  carbohydrates: number;
  proteins: number;
  fats: number;
}

export interface Meal {
  id: string;
  name: string; // Breakfast, Lunch, Snack, Dinner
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
  suggestion: string;
  timing: string;
  walk: string;
  foods: FoodRecommendation[];
  calorieIntake: number;
  carbohydrateNeeds: string;
  proteinNeeds: string;
  weightGain: number;
  date: string;
}
