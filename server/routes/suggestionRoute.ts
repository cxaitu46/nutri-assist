import express from "express";
import {
  generateSuggestion,
  getSuggestions,
  getDailyLog,
  updateDailyLogMeals,
  getMasterFoods,
  createCustomFood,
  getDietPlans,
  createDietPlan,
  deleteDietPlan
} from "../controllers/suggestionController.ts";
import { authMiddleware } from "../middlewares/authMiddleware.ts";

const router = express.Router();

router.post("/suggestions", authMiddleware as any, generateSuggestion as any);
router.get("/suggestions", authMiddleware as any, getSuggestions as any);
router.get("/log", authMiddleware as any, getDailyLog as any);
router.post("/log", authMiddleware as any, updateDailyLogMeals as any);
router.get("/foods", authMiddleware as any, getMasterFoods as any);
router.post("/foods", authMiddleware as any, createCustomFood as any);
router.get("/plans", authMiddleware as any, getDietPlans as any);
router.post("/plans", authMiddleware as any, createDietPlan as any);
router.delete("/plans/:id", authMiddleware as any, deleteDietPlan as any);

export default router;
