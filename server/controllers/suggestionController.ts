import { Response } from "express";
import { db, Meal, LoggedFood } from "../db/config.ts";
import { AuthenticatedRequest } from "../middlewares/authMiddleware.ts";
import { generateAIPersonalizedSuggestion } from "../utils/suggestNutrition.ts";

// 1. Suggestions: Generate Dietary Advice
export const generateSuggestion = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }

    const user = db.getUserById(userId);
    if (!user) {
      res.status(404).json({ message: "User not found" });
      return;
    }

    // Call recommendation generator
    const aiResult = await generateAIPersonalizedSuggestion(user);

    const heightM = user.height / 100;
    const bmiVal = (user.weight / (heightM * heightM)).toFixed(1);

    // Create suggestion in DB
    const newSuggestion = db.createSuggestion(userId, {
      userName: user.username,
      age: user.age,
      height: user.height,
      weight: user.weight,
      bmi: bmiVal,
      suggestion: aiResult.suggestion,
      timing: aiResult.timing,
      walk: aiResult.walk,
      foods: aiResult.foods,
      calorieIntake: aiResult.calorieIntake,
      carbohydrateNeeds: aiResult.carbohydrateNeeds,
      proteinNeeds: aiResult.proteinNeeds,
      weightGain: aiResult.weightGain,
      date: new Date().toLocaleDateString("hi-IN") // as requested by SuggestionSchema
    });

    res.status(201).json(newSuggestion);
  } catch (error: any) {
    console.error("Generate suggestion error:", error);
    res.status(500).json({ message: "Failed to generate suggestions", error: error.message });
  }
};

export const getSuggestions = async (req: AuthenticatedRequest, res: Promise<any>): Promise<void> => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      (res as any).status(401).json({ message: "Unauthorized" });
      return;
    }

    const list = db.getSuggestions(userId);
    // Sort by newest first
    list.reverse();
    (res as any).status(200).json(list);
  } catch (error: any) {
    (res as any).status(500).json({ message: "Failed to retrieve suggestions", error: error.message });
  }
};

// 2. Food Logging: Daily Log
export const getDailyLog = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id;
    const { date } = req.query; // Expects YYYY-MM-DD
    if (!userId || !date) {
      res.status(400).json({ message: "User ID and date parameters are required" });
      return;
    }

    let log = db.getLogByDate(userId, String(date));
    if (!log) {
      // Return empty default log skeleton
      log = {
        id: "",
        userId,
        date: String(date),
        meals: [
          { id: "m1", name: "Breakfast", foods: [] },
          { id: "m2", name: "Lunch", foods: [] },
          { id: "m3", name: "Snack", foods: [] },
          { id: "m4", name: "Dinner", foods: [] }
        ],
        totalCalories: 0,
        totalCarbs: 0,
        totalProtein: 0,
        totalFat: 0
      };
    }

    res.status(200).json(log);
  } catch (error: any) {
    res.status(500).json({ message: "Failed to get daily log", error: error.message });
  }
};

export const updateDailyLogMeals = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }

    const { date, meals } = req.body;
    if (!date || !meals) {
      res.status(400).json({ message: "Date and meals data are required" });
      return;
    }

    const updatedLog = db.createOrUpdateLog(userId, date, meals);
    res.status(200).json(updatedLog);
  } catch (error: any) {
    res.status(500).json({ message: "Failed to update log", error: error.message });
  }
};

// 3. Master Foods List
export const getMasterFoods = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const list = db.getFoods();
    res.status(200).json(list);
  } catch (error: any) {
    res.status(500).json({ message: "Failed to fetch food list", error: error.message });
  }
};

export const createCustomFood = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { name, calories, carbohydrates, proteins, fats } = req.body;
    if (!name || calories === undefined || carbohydrates === undefined || proteins === undefined || fats === undefined) {
      res.status(400).json({ message: "All food properties are required" });
      return;
    }

    const newFood = db.createFood({
      name,
      calories: Number(calories),
      carbohydrates: Number(carbohydrates),
      proteins: Number(proteins),
      fats: Number(fats)
    });

    res.status(201).json(newFood);
  } catch (error: any) {
    res.status(500).json({ message: "Failed to create custom food", error: error.message });
  }
};

// 4. Diet Plans
export const getDietPlans = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }

    const list = db.getDietPlans(userId);
    res.status(200).json(list);
  } catch (error: any) {
    res.status(500).json({ message: "Failed to fetch diet plans", error: error.message });
  }
};

export const createDietPlan = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }

    const { title, description, goal, startDate, endDate, dailyCalorieTarget, dailyCarbTarget, dailyProteinTarget, dailyFatTarget, recommendedMeals } = req.body;

    if (!title || !startDate || !endDate || !dailyCalorieTarget) {
      res.status(400).json({ message: "Title, start date, end date, and calorie target are required" });
      return;
    }

    const newPlan = db.createDietPlan(userId, {
      title,
      description: description || "Personalized Diet Plan",
      goal: goal || "Healthy Lifestyle",
      startDate,
      endDate,
      dailyCalorieTarget: Number(dailyCalorieTarget),
      dailyCarbTarget: Number(dailyCarbTarget || 150),
      dailyProteinTarget: Number(dailyProteinTarget || 80),
      dailyFatTarget: Number(dailyFatTarget || 50),
      recommendedMeals: recommendedMeals || [
        { name: "Breakfast Plan", description: "Oatmeal with fruit and Greek yogurt" },
        { name: "Lunch Plan", description: "Grilled chicken salad with whole wheat bread" },
        { name: "Snack Plan", description: "Handful of almonds and an apple" },
        { name: "Dinner Plan", description: "Baked salmon with brown rice and broccoli" }
      ]
    });

    res.status(201).json(newPlan);
  } catch (error: any) {
    res.status(500).json({ message: "Failed to create diet plan", error: error.message });
  }
};

export const deleteDietPlan = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id;
    const { id } = req.params;
    if (!userId || !id) {
      res.status(400).json({ message: "Required parameters missing" });
      return;
    }

    const success = db.deleteDietPlan(userId, id);
    if (success) {
      res.status(200).json({ message: "Diet plan deleted successfully" });
    } else {
      res.status(404).json({ message: "Diet plan not found" });
    }
  } catch (error: any) {
    res.status(500).json({ message: "Failed to delete diet plan", error: error.message });
  }
};
