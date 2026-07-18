export interface RecommendationResult {
  suggestion: string;
  timing: string;
  walk: string;
  foods: { name: string; grams: string }[];
  calorieIntake: number;
  carbohydrateNeeds: string;
  proteinNeeds: string;
  weightGain: number;
}

/**
 * Generates personalized nutrition and fitness suggestions based on user biometrics and activity profile.
 * Uses a precise rule-based metabolic calculation engine (Mifflin-St Jeor).
 */
export async function generateAIPersonalizedSuggestion(user: {
  username: string;
  age: number;
  weight: number;
  height: number;
  gender: string;
  activityLevel: string;
  goal: string;
}): Promise<RecommendationResult> {
  const heightInMeters = user.height / 100;
  const bmiVal = (user.weight / (heightInMeters * heightInMeters)).toFixed(1);

  // Basal Metabolic Rate (BMR) using Mifflin-St Jeor equation
  let bmr = 10 * user.weight + 6.25 * user.height - 5 * user.age;
  if (user.gender.toLowerCase() === "male" || user.gender.toLowerCase() === "m") {
    bmr += 5;
  } else {
    bmr -= 161;
  }

  // Activity multiplier
  let multiplier = 1.2;
  switch (user.activityLevel.toLowerCase()) {
    case "light":
      multiplier = 1.375;
      break;
    case "moderate":
      multiplier = 1.55;
      break;
    case "active":
      multiplier = 1.725;
      break;
    case "very_active":
      multiplier = 1.9;
      break;
  }
  const tdee = Math.round(bmr * multiplier);

  let targetCalories = tdee;
  let targetChange = 0;
  let suggestionText = "";
  let recommendedFoods: { name: string; grams: string }[] = [];
  let timingAdvice = "";
  let cardioTarget = "";

  if (user.goal === "lose_weight") {
    targetCalories = Math.max(1200, Math.round(tdee - 500));
    targetChange = -0.5;
    suggestionText = `To support your weight-loss goals, your estimated Total Daily Energy Expenditure (TDEE) is calculated at ${tdee} kcal, making a daily budget of ${targetCalories} kcal a highly effective and sustainable target. Focus on nutrient-dense, high-volume foods to maximize satiety while maintaining a caloric deficit. Reduce refined sugars and emphasize vegetables, lean protein sources, and complex carbs.`;
    
    recommendedFoods = [
      { name: "Organic Chicken Breast", grams: "150" },
      { name: "Steamed Broccoli", grams: "200" },
      { name: "Greek Yogurt (0% Fat)", grams: "150" },
      { name: "Fresh Red Apple", grams: "150" }
    ];
    timingAdvice = "Spread your energy intake across 4 structured meals. Prioritize a high-protein breakfast to regulate appetite hormones, and schedule a light, protein-focused snack in the late afternoon to prevent overeating at dinner.";
    cardioTarget = "Aim for a daily baseline of 10,000 brisk steps or 30-40 minutes of low-intensity steady-state (LISS) cardio to elevate passive caloric output and maintain metabolic rate.";
  } else if (user.goal === "gain_weight") {
    targetCalories = Math.round(tdee + 400);
    targetChange = 0.25;
    suggestionText = `To support muscle hypertrophy and controlled mass gain, your daily target is set to ${targetCalories} kcal, establishing a positive energy balance relative to your TDEE of ${tdee} kcal. Ensure adequate protein intake to support tissue repair while increasing calorie density with healthy, unsaturated fats and complex carbohydrates.`;
    
    recommendedFoods = [
      { name: "Steamed Jasmine Rice", grams: "200" },
      { name: "Grilled Atlantic Salmon", grams: "150" },
      { name: "Raw Almonds / Walnuts", grams: "40" },
      { name: "Premium Whey Protein", grams: "35" }
    ];
    timingAdvice = "Consume a meal or meal-replacement shake every 3-4 hours to comfortably meet your daily calorie target. Ensure a carbohydrate-rich pre-workout meal 90 minutes prior to training, and a high-protein recovery shake immediately post-workout.";
    cardioTarget = "Keep cardio to a moderate 2-3 sessions per week of 20 minutes of light cycling or walking. Focus core energy expenditure on progressive resistance training.";
  } else {
    targetChange = 0;
    suggestionText = `To maintain your current weight and optimize overall performance, your calorie budget matches your TDEE of ${tdee} kcal. Focus on high-quality macronutrient sources, dietary variety, and adequate micronutrient coverage to support energy levels, hormonal health, and cognitive stamina.`;
    
    recommendedFoods = [
      { name: "Roasted Sweet Potato", grams: "150" },
      { name: "Organic Firm Tofu", grams: "150" },
      { name: "Whole Cage-Free Eggs", grams: "100" },
      { name: "Rolled Oats", grams: "60" }
    ];
    timingAdvice = "Maintain a consistent three-meal structure with a nutrient-balanced afternoon snack. Prioritize complex carbohydrates around periods of cognitive or physical demand.";
    cardioTarget = "Aim for 8,000 steps daily combined with 150 minutes of moderate-intensity zone-2 cardio per week to support long-term cardiovascular health and general aerobic fitness.";
  }

  // Macronutrient breakdown
  // Protein: 1.8g per kg body weight
  const proteinG = Math.round(user.weight * 1.8);
  // Fat: 25% of calorie budget
  const fatG = Math.round((targetCalories * 0.25) / 9);
  // Carbs: remaining energy budget
  const carbG = Math.round((targetCalories - (proteinG * 4) - (fatG * 9)) / 4);

  return {
    suggestion: suggestionText,
    timing: timingAdvice,
    walk: cardioTarget,
    foods: recommendedFoods,
    calorieIntake: targetCalories,
    carbohydrateNeeds: `${carbG - 15}g - ${carbG + 15}g`,
    proteinNeeds: `${proteinG - 10}g - ${proteinG + 10}g`,
    weightGain: targetChange
  };
}
