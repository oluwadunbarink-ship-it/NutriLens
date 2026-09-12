export type FoodCategory =
  | 'fruit'
  | 'vegetables'
  | 'protein'
  | 'dairy'
  | 'grains'
  | 'snacks'
  | 'beverages'
  | 'fast food'
  | 'desserts'
  | 'condiments';

export interface FoodDBItem {
  id: string;
  name: string;
  emoji: string;
  category: FoodCategory;
  serving_size: number;
  serving_unit: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  barcode?: string;
}

function food(
  name: string,
  emoji: string,
  category: FoodCategory,
  serving_size: number,
  serving_unit: string,
  calories: number,
  protein: number,
  carbs: number,
  fat: number,
  barcode?: string
): FoodDBItem {
  return {
    id: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    name,
    emoji,
    category,
    serving_size,
    serving_unit,
    calories,
    protein,
    carbs,
    fat,
    barcode,
  };
}

export const FOOD_DB: FoodDBItem[] = [
  // Fruits
  food('Apple', '🍎', 'fruit', 182, 'medium', 95, 0.5, 25, 0.3),
  food('Banana', '🍌', 'fruit', 118, 'medium', 105, 1.3, 27, 0.4),
  food('Orange', '🍊', 'fruit', 140, 'medium', 62, 1.2, 15, 0.2),
  food('Strawberries', '🍓', 'fruit', 150, 'cup', 46, 1, 11, 0.4),
  food('Blueberries', '🫐', 'fruit', 148, 'cup', 84, 1.1, 21, 0.5),
  food('Grapes', '🍇', 'fruit', 151, 'cup', 104, 1.1, 27, 0.2),
  food('Watermelon', '🍉', 'fruit', 280, 'cup', 86, 1.7, 22, 0.4),
  food('Pineapple', '🍍', 'fruit', 165, 'cup', 82, 0.9, 22, 0.2),
  food('Mango', '🥭', 'fruit', 165, 'cup', 99, 1.4, 25, 0.6),
  food('Avocado', '🥑', 'fruit', 100, 'half', 160, 2, 8.5, 14.7),
  food('Peach', '🍑', 'fruit', 150, 'medium', 58, 1.4, 14, 0.4),
  food('Pear', '🍐', 'fruit', 178, 'medium', 101, 0.6, 27, 0.2),
  food('Kiwi', '🥝', 'fruit', 76, 'medium', 47, 0.9, 11, 0.4),
  food('Cherries', '🍒', 'fruit', 140, 'cup', 87, 1.4, 22, 0.3),
  food('Raspberries', '🍇', 'fruit', 123, 'cup', 64, 1.5, 15, 0.8),

  // Vegetables
  food('Broccoli', '🥦', 'vegetables', 91, 'cup', 31, 2.5, 6, 0.3),
  food('Carrots', '🥕', 'vegetables', 128, 'cup', 52, 1.2, 12, 0.3),
  food('Spinach', '🥬', 'vegetables', 30, 'cup', 7, 0.9, 1.1, 0.1),
  food('Kale', '🥬', 'vegetables', 67, 'cup', 33, 2.9, 6.7, 0.5),
  food('Tomato', '🍅', 'vegetables', 123, 'medium', 22, 1.1, 4.8, 0.2),
  food('Cucumber', '🥒', 'vegetables', 104, 'cup', 16, 0.7, 3.8, 0.1),
  food('Bell Pepper', '🫑', 'vegetables', 149, 'medium', 37, 1.2, 8.6, 0.4),
  food('Sweet Potato', '🍠', 'vegetables', 200, 'medium', 180, 4, 41, 0.3),
  food('Corn', '🌽', 'vegetables', 132, 'cup', 125, 4.7, 27, 1.9),
  food('Mushrooms', '🍄', 'vegetables', 70, 'cup', 15, 2.2, 2.3, 0.2),
  food('Onion', '🧅', 'vegetables', 110, 'medium', 44, 1.2, 10, 0.1),
  food('Green Beans', '🫛', 'vegetables', 125, 'cup', 34, 2, 8, 0.1),
  food('Cauliflower', '🥦', 'vegetables', 107, 'cup', 27, 2.1, 5.2, 0.3),
  food('Asparagus', '🥬', 'vegetables', 134, 'cup', 27, 3, 5, 0.2),

  // Protein
  food('Chicken Breast (grilled)', '🍗', 'protein', 150, 'g', 248, 46.5, 0, 5.6),
  food('Chicken Thigh (roasted)', '🍗', 'protein', 130, 'g', 258, 24, 0, 17),
  food('Salmon (grilled)', '🐟', 'protein', 150, 'g', 280, 33, 0, 16),
  food('Tuna (canned in water)', '🐟', 'protein', 100, 'g', 116, 25.5, 0, 0.8),
  food('Shrimp', '🦐', 'protein', 100, 'g', 99, 24, 0.2, 0.3),
  food('Ground Beef 85% (cooked)', '🥩', 'protein', 150, 'g', 318, 32, 0, 20),
  food('Lean Steak (grilled)', '🥩', 'protein', 150, 'g', 300, 43, 0, 14),
  food('Turkey Breast (roasted)', '🦃', 'protein', 120, 'g', 162, 31, 0, 4),
  food('Egg (large)', '🥚', 'protein', 50, 'piece', 72, 6.3, 0.4, 4.8),
  food('Tofu', '🟨', 'protein', 126, 'half', 181, 19, 4, 11),
  food('Black Beans (cooked)', '🫘', 'protein', 172, 'cup', 227, 15, 41, 0.9),
  food('Lentils (cooked)', '🫘', 'protein', 198, 'cup', 230, 18, 40, 0.8),
  food('Chickpeas (cooked)', '🫘', 'protein', 164, 'cup', 269, 14.5, 45, 4.3),
  food('Bacon (cooked)', '🥓', 'protein', 35, '3 slices', 161, 12, 0.5, 12),
  food('Baked Cod', '🐟', 'protein', 150, 'g', 150, 32, 0, 1.2),

  // Dairy
  food('Milk (2%)', '🥛', 'dairy', 240, 'cup', 122, 8, 12, 4.8),
  food('Greek Yogurt (plain)', '🥄', 'dairy', 170, 'container', 100, 17, 6, 0.7),
  food('Cheddar Cheese', '🧀', 'dairy', 28, 'slice', 113, 6.4, 0.4, 9.3),
  food('Mozzarella', '🧀', 'dairy', 28, 'ounce', 85, 6.3, 0.6, 6.3),
  food('Cottage Cheese (2%)', '🥣', 'dairy', 113, 'half', 92, 12, 5, 2.5),
  food('Butter', '🧈', 'dairy', 14, 'tbsp', 102, 0.1, 0, 11.5),
  food('Almond Milk (unsweetened)', '🥛', 'dairy', 240, 'cup', 30, 1, 1, 2.5),
  food('Parmesan', '🧀', 'dairy', 20, 'tbsp', 84, 7.7, 0.6, 5.6),

  // Grains
  food('White Rice (cooked)', '🍚', 'grains', 158, 'cup', 205, 4.3, 45, 0.4),
  food('Brown Rice (cooked)', '🍚', 'grains', 195, 'cup', 216, 5, 45, 1.8),
  food('White Bread', '🍞', 'grains', 28, 'slice', 79, 2.7, 15, 1.1),
  food('Whole Wheat Bread', '🍞', 'grains', 32, 'slice', 81, 4, 14, 1.1),
  food('Oatmeal (cooked)', '🥣', 'grains', 234, 'cup', 158, 6, 27, 3.2),
  food('Quinoa (cooked)', '🌾', 'grains', 185, 'cup', 222, 8, 39, 3.6),
  food('Pasta (cooked)', '🍝', 'grains', 140, 'cup', 220, 8, 43, 1.3),
  food('Bagel (plain)', '🥯', 'grains', 100, 'piece', 280, 11, 55, 1.5),
  food('Tortilla (flour)', '🫓', 'grains', 60, 'piece', 190, 5, 31, 4.5),
  food('Granola', '🥣', 'grains', 60, 'half', 240, 6, 36, 9),
  food('Sweet Cornbread', '🌽', 'grains', 60, 'piece', 198, 4, 28, 8),

  // Snacks
  food('Almonds', '🌰', 'snacks', 28, 'ounce', 162, 6, 6, 14),
  food('Peanuts', '🥜', 'snacks', 28, 'ounce', 161, 7.3, 4.6, 14),
  food('Cashews', '🥜', 'snacks', 28, 'ounce', 157, 5, 9, 12),
  food('Walnuts', '🌰', 'snacks', 28, 'ounce', 185, 4.3, 3.9, 18.5),
  food('Dark Chocolate (70%)', '🍫', 'snacks', 28, 'ounce', 170, 2, 13, 12),
  food('Milk Chocolate', '🍫', 'snacks', 28, 'ounce', 152, 2.2, 17, 8.4),
  food('Potato Chips', '🍟', 'snacks', 28, 'ounce', 152, 2, 15, 10),
  food('Popcorn (air-popped)', '🍿', 'snacks', 8, 'cup', 31, 1, 6, 0.4),
  food('Pretzels', '🥨', 'snacks', 28, 'ounce', 108, 2.8, 23, 0.8),
  food('Peanut Butter', '🥜', 'snacks', 32, 'tbsp', 188, 8, 7, 16),
  food('Hummus', '🫛', 'snacks', 30, 'tbsp', 70, 2, 4, 5),
  food('Protein Bar', '🍫', 'snacks', 60, 'bar', 220, 20, 23, 7, '09742151003126'),
  food('Granola Bar', '🍫', 'snacks', 42, 'bar', 190, 3, 27, 7, '01600015150014'),
  food('Apple Chips', '🍎', 'snacks', 30, 'bag', 110, 0, 26, 0.5),

  // Beverages
  food('Water', '💧', 'beverages', 240, 'cup', 0, 0, 0, 0),
  food('Black Coffee', '☕', 'beverages', 240, 'cup', 2, 0.3, 0, 0),
  food('Green Tea', '🍵', 'beverages', 240, 'cup', 2, 0, 0.5, 0),
  food('Orange Juice', '🍊', 'beverages', 240, 'cup', 112, 1.7, 26, 0.5),
  food('Coca-Cola', '🥤', 'beverages', 355, 'can', 140, 0, 39, 0, '04900000617378'),
  food('Diet Coke', '🥤', 'beverages', 355, 'can', 0, 0, 0, 0, '04900006171519'),
  food('Sprite', '🥤', 'beverages', 355, 'can', 140, 0, 38, 0, '04900001775976'),
  food('Red Bull', '🥤', 'beverages', 250, 'can', 110, 0, 27, 0, '9002490100070'),
  food('Beer (light)', '🍺', 'beverages', 355, 'can', 103, 0.9, 6.1, 0),
  food('Red Wine', '🍷', 'beverages', 148, 'glass', 125, 0.1, 3.8, 0),
  food('Protein Shake', '🥤', 'beverages', 330, 'bottle', 180, 25, 6, 3.5),
  food('Coconut Water', '🥥', 'beverages', 240, 'cup', 46, 1.7, 9, 0.5),

  // Fast Food
  food('Cheeseburger', '🍔', 'fast food', 120, 'burger', 303, 15, 30, 14),
  food('French Fries (medium)', '🍟', 'fast food', 117, 'serving', 365, 4, 48, 17),
  food('Pepperoni Pizza (2 slices)', '🍕', 'fast food', 226, '2 slices', 600, 28, 60, 28),
  food('Chicken Nuggets (6)', '🐔', 'fast food', 96, '6 pieces', 270, 14, 16, 17),
  food('Chicken Tenders (3)', '🐔', 'fast food', 129, '3 pieces', 300, 24, 17, 14),
  food('Hot Dog', '🌭', 'fast food', 100, 'piece', 290, 11, 24, 17),
  food('Taco (beef)', '🌮', 'fast food', 170, 'piece', 210, 10, 20, 10),
  food('Burrito (bean & cheese)', '🌯', 'fast food', 300, 'piece', 500, 18, 70, 16),
  food('Subway Turkey Sandwich (6")', '🥪', 'fast food', 250, 'sandwich', 280, 18, 46, 4),
  food('McDonald\u2019s Big Mac', '🍔', 'fast food', 219, 'burger', 563, 26, 45, 33),

  // Desserts
  food('Chocolate Chip Cookie', '🍪', 'desserts', 16, 'piece', 78, 0.9, 9.3, 4.5),
  food('Brownie', '🍫', 'desserts', 50, 'piece', 225, 3, 30, 11),
  food('Ice Cream (vanilla)', '🍨', 'desserts', 132, 'half', 137, 2.3, 16, 7.3),
  food('Chocolate Cake', '🍰', 'desserts', 80, 'slice', 285, 4, 40, 13),
  food('Cheesecake', '🍰', 'desserts', 92, 'slice', 257, 4.4, 20, 18),
  food('Donut (glazed)', '🍩', 'desserts', 60, 'piece', 269, 3.6, 32, 14.6),
  food('Cinnamon Roll', '🥐', 'desserts', 70, 'piece', 250, 4, 38, 9),
  food('Gelato', '🍨', 'desserts', 90, 'half', 220, 3, 27, 11),

  // Condiments
  food('Olive Oil', '🫒', 'condiments', 14, 'tbsp', 119, 0, 0, 13.5),
  food('Mayonnaise', '🥫', 'condiments', 14, 'tbsp', 94, 0.1, 0.1, 10.3),
  food('Ketchup', '🍅', 'condiments', 17, 'tbsp', 19, 0.2, 4.5, 0),
  food('Mustard', '🟡', 'condiments', 5, 'tsp', 3, 0.2, 0.3, 0.2),
  food('Ranch Dressing', '🥗', 'condiments', 30, 'tbsp', 129, 0.4, 1.7, 13.6),
  food('Honey', '🍯', 'condiments', 21, 'tbsp', 64, 0.06, 17, 0),
  food('Maple Syrup', '🍁', 'condiments', 20, 'tbsp', 52, 0, 13.4, 0),
  food('Marinara Sauce', '🍅', 'condiments', 100, 'half', 55, 1.5, 10, 1.5),
];

export function searchFoods(query: string, limit = 24): FoodDBItem[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return FOOD_DB.filter(
    (f) =>
      f.name.toLowerCase().includes(q) ||
      f.category.toLowerCase().includes(q)
  ).slice(0, limit);
}

export function foodByBarcode(code: string): FoodDBItem | undefined {
  const normalized = code.replace(/\D/g, '');
  return FOOD_DB.find((f) => f.barcode && f.barcode.replace(/\D/g, '') === normalized);
}

export const POPULAR_FOODS: FoodDBItem[] = [
  FOOD_DB.find((f) => f.name === 'Chicken Breast (grilled)')!,
  FOOD_DB.find((f) => f.name === 'Banana')!,
  FOOD_DB.find((f) => f.name === 'Apple')!,
  FOOD_DB.find((f) => f.name === 'Egg (large)')!,
  FOOD_DB.find((f) => f.name === 'Greek Yogurt (plain)')!,
  FOOD_DB.find((f) => f.name === 'White Rice (cooked)')!,
  FOOD_DB.find((f) => f.name === 'Oatmeal (cooked)')!,
  FOOD_DB.find((f) => f.name === 'Salmon (grilled)')!,
  FOOD_DB.find((f) => f.name === 'Avocado')!,
  FOOD_DB.find((f) => f.name === 'Almonds')!,
  FOOD_DB.find((f) => f.name === 'Broccoli')!,
  FOOD_DB.find((f) => f.name === 'Sweet Potato')!,
];

export function foodToFoodItem(f: FoodDBItem) {
  return {
    name: f.name,
    portion_size: f.serving_size,
    portion_unit: f.serving_unit,
    calories: f.calories,
    protein: f.protein,
    carbs: f.carbs,
    fat: f.fat,
    confidence: 1,
  };
}

export function foodToSavedFood(f: FoodDBItem) {
  return {
    name: f.name,
    emoji: f.emoji,
    serving_size: f.serving_size,
    serving_unit: f.serving_unit,
    calories: f.calories,
    protein: f.protein,
    carbs: f.carbs,
    fat: f.fat,
  };
}