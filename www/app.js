const KEY = 'khalil_fitness_exact_macros_v4';

const defaults = {
  water: 0,
  activeDiet: 'training',
  previousArchive: null,
  trainingStartDate: null,
  trainingScheduleVersion: 4,
  dietPlanVersion: 2,
  diets: {
    training: {
      label: 'Training Day',
      meals: [
        { name: 'Cream of Rice', eaten: false, calories: 180, protein: 4, carbs: 40.2, fats: 0.4, foodsText: '50g Cream of Rice', ingredients: [{ name: 'Cream of Rice', quantity: '50 g' }] },
        { name: 'Cream of Rice + Whey + Peanut Butter', eaten: false, calories: 584.8, protein: 32.4, carbs: 104.8, fats: 4.4, foodsText: '120g Cream of Rice, 1 scoop Bulk Pure Whey Protein, 5g Peanut Butter', ingredients: [{ name: 'Cream of Rice', quantity: '120 g' }, { name: 'Bulk Pure Whey Protein', quantity: '1 scoop (32 g)' }, { name: 'Peanut Butter', quantity: '5 g' }] },
        { name: 'Oats + Egg Whites + Eggs + Banana + Whey', eaten: false, calories: 720.5, protein: 63.5, carbs: 79.8, fats: 16.3, foodsText: '70g Oats, 150g Egg Whites, 2 Whole Eggs, 1 Banana, 1 scoop Bulk Pure Whey Protein', ingredients: [{ name: 'Oats', quantity: '70 g' }, { name: 'Egg Whites', quantity: '150 g' }, { name: 'Whole Egg', quantity: '2 eggs' }, { name: 'Banana', quantity: '1 banana' }, { name: 'Bulk Pure Whey Protein', quantity: '1 scoop (32 g)' }] },
        { name: 'Potatoes + Chicken + Olive Oil', eaten: false, calories: 467.7, protein: 46.3, carbs: 51, fats: 7.9, foodsText: '300g White Potatoes, 175g Chicken Breast, 5g Olive Oil', ingredients: [{ name: 'White Potatoes', quantity: '300 g' }, { name: 'Chicken Breast', quantity: '175 g raw' }, { name: 'Olive Oil', quantity: '5 g' }] },
        { name: 'Rice + Chicken + Olive Oil', eaten: false, calories: 568.4, protein: 46.1, carbs: 63.4, fats: 13.7, foodsText: '80g Rice (dry), 175g Chicken Breast, 10g Olive Oil', ingredients: [{ name: 'Rice (dry)', quantity: '80 g' }, { name: 'Chicken Breast', quantity: '175 g raw' }, { name: 'Olive Oil', quantity: '10 g' }] },
        { name: 'Skyr', eaten: false, calories: 155, protein: 25, carbs: 12.3, fats: 0.5, foodsText: '250g Skyr', ingredients: [{ name: 'Skyr', quantity: '250 g' }] }
      ]
    },
    rest: {
      label: 'Rest Day',
      meals: [
        { name: 'Oats + Egg Whites + Eggs + Peanut Butter', eaten: false, calories: 502.3, protein: 45.7, carbs: 36.4, fats: 18.5, foodsText: '50g Oats, 200g Egg Whites, 2 Whole Eggs, 10g Peanut Butter', ingredients: [{ name: 'Oats', quantity: '50 g' }, { name: 'Egg Whites', quantity: '200 g' }, { name: 'Whole Egg', quantity: '2 eggs' }, { name: 'Peanut Butter', quantity: '10 g' }] },
        { name: 'Potatoes + Chicken + Olive Oil', eaten: false, calories: 511.9, protein: 46.3, carbs: 51, fats: 12.9, foodsText: '300g White Potatoes, 175g Chicken Breast, 10g Olive Oil', ingredients: [{ name: 'White Potatoes', quantity: '300 g' }, { name: 'Chicken Breast', quantity: '175 g raw' }, { name: 'Olive Oil', quantity: '10 g' }] },
        { name: 'Rice + Chicken + Olive Oil', eaten: false, calories: 499.9, protein: 44.8, carbs: 48, fats: 13, foodsText: '60g Rice (dry), 175g Chicken Breast, 10g Olive Oil', ingredients: [{ name: 'Rice (dry)', quantity: '60 g' }, { name: 'Chicken Breast', quantity: '175 g raw' }, { name: 'Olive Oil', quantity: '10 g' }] },
        { name: 'Skyr + Whey + Peanut Butter', eaten: false, calories: 337.7, protein: 49.7, carbs: 19.2, fats: 6.6, foodsText: '250g Skyr, 1 scoop Bulk Pure Whey Protein, 10g Peanut Butter', ingredients: [{ name: 'Skyr', quantity: '250 g' }, { name: 'Bulk Pure Whey Protein', quantity: '1 scoop (32 g)' }, { name: 'Peanut Butter', quantity: '10 g' }] },
        { name: 'Apple', eaten: false, calories: 93.6, protein: 0.5, carbs: 24.8, fats: 0.4, foodsText: '1 medium Apple', ingredients: [{ name: 'Apple', quantity: '180 g' }] }
      ]
    }
  },
  weights: {}
};

let data;
try {
  data = JSON.parse(localStorage.getItem(KEY) || 'null') || structuredClone(defaults);
} catch {
  data = structuredClone(defaults);
}
let calendarDate = (() => {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), 1);
})();
let selectedDate = toKey(new Date());

// Calibrated to the completed Back / Lat Pulldown workout on Saturday 19 Dec 2026.
// Monday is the fixed rest day; Sunday remains a training day.
const TRAINING_ANCHOR_KEY = '2026-12-18';

const trainingCycle = [
  'Shoulders / Chest',
  'Back / Lat Pulldown',
  'Biceps / Triceps',
  'Legs / Quadriceps',
  'Chest / Shoulders',
  'Back / Seated Pull',
  'Triceps / Biceps',
  'Legs / Hamstrings'
];

let stateNeedsSave = false;

function migrateDataState() {
  if (!data || typeof data !== 'object') {
    data = structuredClone(defaults);
    return true;
  }

  let changed = false;
  if (!data.diets || typeof data.diets !== 'object') {
    data.diets = structuredClone(defaults.diets);
    changed = true;
  }
  if (!data.diets.training) {
    data.diets.training = structuredClone(defaults.diets.training);
    changed = true;
  }
  if (!data.diets.rest) {
    data.diets.rest = structuredClone(defaults.diets.rest);
    changed = true;
  }
  if (!data.weights || typeof data.weights !== 'object') {
    data.weights = {};
    changed = true;
  }
  if (!Number.isFinite(data.water)) {
    data.water = 0;
    changed = true;
  }
  if (!['training', 'rest'].includes(data.activeDiet)) {
    data.activeDiet = 'training';
    changed = true;
  }
  if (!Object.prototype.hasOwnProperty.call(data, 'previousArchive')) {
    data.previousArchive = null;
    changed = true;
  }
  if (data.dietPlanVersion !== 2) {
    data.diets.training = structuredClone(defaults.diets.training);
    data.dietPlanVersion = 2;
    changed = true;
  }
  if (data.trainingScheduleVersion !== 4) {
    data.trainingStartDate = TRAINING_ANCHOR_KEY;
    data.trainingScheduleVersion = 4;
    changed = true;
  }
  return changed;
}

stateNeedsSave = migrateDataState();

function save() {
  localStorage.setItem(KEY, JSON.stringify(data));
}

function $(selector) {
  return document.querySelector(selector);
}

function $$(selector) {
  return Array.from(document.querySelectorAll(selector));
}

function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, char => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  }[char]));
}

function toKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function fromKey(key) {
  const [year, month, day] = String(key).split('-').map(Number);
  return new Date(year, month - 1, day);
}

function startOfDay(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function addDays(date, days) {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

function dayDiff(from, to) {
  return Math.round((startOfDay(to) - startOfDay(from)) / 86400000);
}

function positiveModulo(value, modulo) {
  return ((value % modulo) + modulo) % modulo;
}

function ensureDataShape() {
  if (!data.trainingStartDate || stateNeedsSave) {
    data.trainingStartDate = TRAINING_ANCHOR_KEY;
    stateNeedsSave = false;
    save();
  }
}

function cleanNumber(value) {
  if (value === null || value === undefined) return 0;
  const cleaned = String(value).replace(',', '.').replace(/[^\d.-]/g, '');
  const parsed = parseFloat(cleaned);
  return Number.isNaN(parsed) ? 0 : parsed;
}

function fmtNumber(value) {
  const rounded = Math.round((value || 0) * 10) / 10;
  return Number.isInteger(rounded) ? String(rounded) : String(rounded);
}

function getWeightValues() {
  return Object.entries(data.weights)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, value]) => ({ date, value: parseFloat(value) }))
    .filter(item => !Number.isNaN(item.value));
}

function average(values) {
  if (!values.length) return null;
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function zeroMacros() {
  return { calories: 0, protein: 0, carbs: 0, fats: 0 };
}

function addMacros(a, b) {
  return {
    calories: a.calories + cleanNumber(b.calories),
    protein: a.protein + cleanNumber(b.protein),
    carbs: a.carbs + cleanNumber(b.carbs),
    fats: a.fats + cleanNumber(b.fats)
  };
}

function macrosForMeal(meal) {
  return {
    calories: cleanNumber(meal.calories),
    protein: cleanNumber(meal.protein),
    carbs: cleanNumber(meal.carbs),
    fats: cleanNumber(meal.fats)
  };
}

function macrosForDiet(diet) {
  return diet.meals.reduce((total, meal) => addMacros(total, macrosForMeal(meal)), zeroMacros());
}

function macrosForCheckedMeals(diet) {
  return diet.meals.filter(meal => meal.eaten).reduce((total, meal) => addMacros(total, macrosForMeal(meal)), zeroMacros());
}

function macroText(consumed, total, key, suffix = 'g') {
  const left = fmtNumber(consumed[key]);
  const right = fmtNumber(total[key]);
  return key === 'calories' ? `${left} / ${right}` : `${left} / ${right}${suffix}`;
}

function splitFoods(text) {
  return String(text || '')
    .split(',')
    .map(part => part.trim())
    .filter(Boolean);
}

function goTo(page) {
  $$('.page').forEach(section => section.classList.remove('active'));
  $$('.tab').forEach(tab => tab.classList.remove('active'));
  $(`#${page}`).classList.add('active');
  $(`.tab[data-page="${page}"]`)?.classList.add('active');
  renderAll();
}

$$('[data-dashboard-page]').forEach(button => button.addEventListener('click', () => goTo(button.dataset.dashboardPage)));

$$('.tab').forEach(tab => {
  tab.addEventListener('click', () => goTo(tab.dataset.page));
});

$('#resetAll').addEventListener('click', () => {
  if (confirm('Delete all saved tracker data?')) {
    data = structuredClone(defaults);
    save();
    renderAll();
  }
});

function renderDiet() {
  const type = data.activeDiet;
  const diet = data.diets[type];
  const meals = diet.meals;
  const done = meals.filter(meal => meal.eaten).length;
  const totalMacros = macrosForDiet(diet);
  const consumedMacros = macrosForCheckedMeals(diet);

  $('#trainingDiet').classList.toggle('active', type === 'training');
  $('#restDiet').classList.toggle('active', type === 'rest');
  $('#macroCalories').textContent = macroText(consumedMacros, totalMacros, 'calories', '');
  $('#macroProtein').textContent = macroText(consumedMacros, totalMacros, 'protein');
  $('#macroCarbs').textContent = macroText(consumedMacros, totalMacros, 'carbs');
  $('#macroFats').textContent = macroText(consumedMacros, totalMacros, 'fats');

  $('#waterBig').textContent = `${data.water.toFixed(1)} L`;
  $('#waterBar').style.width = `${Math.min(100, data.water / 4 * 100)}%`;
  $('#mealCounter').textContent = `${done}/${meals.length}`;
  $('#downloadPreviousPdf').classList.toggle('hidden', !data.previousArchive);

  $('#mealList').innerHTML = meals.map((meal, index) => {
    const m = macrosForMeal(meal);
    const mealLabel = meal.title || meal.name || `Meal ${index + 1}`;
    return `
      <div class="meal-card ${meal.eaten ? 'done' : ''}">
        <div class="meal-top">
          <span class="meal-number">${index + 1}</span>
          <button class="meal-open" data-open-meal="${index}" aria-label="View ingredients for ${esc(mealLabel)}">
            <div class="meal-title">${esc(mealLabel)}</div>
            <div class="meal-macros">Tap to view quantities · 
              ${fmtNumber(m.calories)} kcal • P ${fmtNumber(m.protein)}g • C ${fmtNumber(m.carbs)}g • F ${fmtNumber(m.fats)}g
            </div>
          </button>
          <button class="check-circle" data-toggle-meal="${index}">${meal.eaten ? '✓' : ''}</button>
        </div>
      </div>
    `;
  }).join('');

  $$('[data-toggle-meal]').forEach(button => {
    button.addEventListener('click', () => {
      const i = Number(button.dataset.toggleMeal);
      data.diets[data.activeDiet].meals[i].eaten = !data.diets[data.activeDiet].meals[i].eaten;
      save();
      renderAll();
    });
  });
  $$('[data-open-meal]').forEach(button => {
    button.addEventListener('click', () => showMealDetails(Number(button.dataset.openMeal)));
  });
}

function showMealDetails(index) {
  const meal = data.diets[data.activeDiet].meals[index];
  const dialog = $('#mealDetailsDialog');
  if (!meal || !dialog) return;
  const m = macrosForMeal(meal);
  const ingredients = Array.isArray(meal.ingredients) && meal.ingredients.length
    ? meal.ingredients
    : splitFoods(meal.foodsText).map(item => ({ name: item, quantity: '' }));
  $('#mealDialogTitle').textContent = meal.title || meal.name || 'Ingredients';
  $('#mealDialogMacros').textContent = `${fmtNumber(m.calories)} kcal · ${fmtNumber(m.protein)}g protein · ${fmtNumber(m.carbs)}g carbs · ${fmtNumber(m.fats)}g fat`;
  $('#mealDialogIngredients').innerHTML = ingredients.map(item => `
    <div class="ingredient-row"><span>${esc(item.name)}</span><strong>${esc(item.quantity || '')}</strong></div>
  `).join('');
  if (typeof dialog.showModal === 'function') dialog.showModal();
  else dialog.setAttribute('open', '');
}

$('#closeMealDialog')?.addEventListener('click', () => $('#mealDetailsDialog')?.close());
$('#mealDetailsDialog')?.addEventListener('click', event => {
  if (event.target === event.currentTarget) event.currentTarget.close();
});

$('#trainingDiet').addEventListener('click', () => {
  data.activeDiet = 'training';
  save();
  renderAll();
});

$('#restDiet').addEventListener('click', () => {
  data.activeDiet = 'rest';
  save();
  renderAll();
});

$('#waterMinus').addEventListener('click', () => {
  data.water = Math.max(0, data.water - 0.5);
  save();
  renderAll();
});

$('#waterPlus').addEventListener('click', () => {
  data.water += 0.5;
  save();
  renderAll();
});

$('#resetToday').addEventListener('click', () => {
  data.diets[data.activeDiet].meals.forEach(meal => meal.eaten = false);
  data.water = 0;
  save();
  renderAll();
});

function normalizeHeaderKey(key) {
  return String(key || '').trim().toLowerCase();
}

function getRowValue(row, names) {
  const entries = Object.entries(row);
  for (const name of names) {
    const wanted = normalizeHeaderKey(name);
    const found = entries.find(([key]) => normalizeHeaderKey(key) === wanted);
    if (found) return found[1];
  }
  return '';
}

function hasActualNumber(value) {
  const raw = String(value ?? '').trim();
  if (!raw) return false;
  const cleaned = raw.replace(',', '.').replace(/[^\d.-]/g, '');
  return cleaned !== '' && cleaned !== '-' && cleaned !== '.' && cleaned !== '-.' && Number.isFinite(Number(cleaned));
}

function hasMeaningfulFoods(value) {
  const text = String(value ?? '').trim();
  if (!text) return false;
  return !['-', 'n/a', 'na', 'none', 'tbd', 'foods', 'food'].includes(text.toLowerCase());
}

function normalizedFoodName(value) {
  return String(value ?? '').trim().toLowerCase().replace(/\s+/g, ' ');
}

function dietKeyFromDayType(value) {
  const dayType = normalizedFoodName(value);
  if (dayType.includes('training')) return 'training';
  if (dayType.includes('rest')) return 'rest';
  return null;
}

function findSheet(workbook, wantedName) {
  const normalizedWanted = wantedName.toLowerCase().replace(/\s+/g, '');
  const actualName = workbook.SheetNames.find(name =>
    String(name).toLowerCase().replace(/\s+/g, '') === normalizedWanted
  );
  return actualName ? workbook.Sheets[actualName] : null;
}

function parseIngredientWorkbook(workbook) {
  const assumptionsSheet = findSheet(workbook, 'Nutrition Assumptions');
  const ingredientsSheet = findSheet(workbook, 'Meal Ingredients');
  if (!assumptionsSheet || !ingredientsSheet) return null;

  const assumptions = new Map();
  const assumptionRows = XLSX.utils.sheet_to_json(assumptionsSheet, { defval: '' });
  assumptionRows.forEach((row, index) => {
    const name = String(getRowValue(row, ['Food', 'Food Name', 'Ingredient'])).trim();
    if (!name) return;
    const unitLabel = String(getRowValue(row, ['Unit Label', 'Unit', 'Serving Unit'])).trim();
    const unitWeightRaw = getRowValue(row, ['Unit Weight (g)', 'Unit Weight', 'Weight per Unit (g)']);
    const servingRaw = getRowValue(row, ['Serving Basis (g)', 'Serving Basis', 'Serving (g)', 'Serving']);
    const caloriesRaw = getRowValue(row, ['Calories', 'Kcal', 'Calorie']);
    const proteinRaw = getRowValue(row, ['Protein', 'Protein (g)', 'Protein g']);
    const carbsRaw = getRowValue(row, ['Carbs', 'Carbohydrates', 'Carbs (g)', 'Carbs g']);
    const fatsRaw = getRowValue(row, ['Fat', 'Fats', 'Fat (g)', 'Fats (g)', 'Fat g']);
    const macroValues = [caloriesRaw, proteinRaw, carbsRaw, fatsRaw];
    if (!macroValues.every(hasActualNumber)) {
      throw new Error(`Nutrition Assumptions row ${index + 2} for ${name} needs numeric macros.`);
    }
    const isLegacyServingFormat = hasActualNumber(servingRaw) && !hasActualNumber(unitWeightRaw);
    if (isLegacyServingFormat && cleanNumber(servingRaw) <= 0) {
      throw new Error(`Nutrition Assumptions row ${index + 2} for ${name} needs a positive serving basis.`);
    }
    if (!isLegacyServingFormat && (!hasActualNumber(unitWeightRaw) || cleanNumber(unitWeightRaw) <= 0 || !unitLabel)) {
      throw new Error(`Nutrition Assumptions row ${index + 2} for ${name} needs Unit Label and a positive Unit Weight (g).`);
    }
    const key = normalizedFoodName(name);
    if (assumptions.has(key)) throw new Error(`Nutrition Assumptions has the food ${name} more than once.`);
    assumptions.set(key, {
      name,
      format: isLegacyServingFormat ? 'legacy-serving' : 'per-100g',
      serving: cleanNumber(servingRaw),
      unitLabel,
      unitWeight: cleanNumber(unitWeightRaw),
      calories: cleanNumber(caloriesRaw),
      protein: cleanNumber(proteinRaw),
      carbs: cleanNumber(carbsRaw),
      fats: cleanNumber(fatsRaw)
    });
  });

  const groupedMeals = { training: new Map(), rest: new Map() };
  const unmatchedFoods = [];
  let ingredientRowsFound = 0;
  const ingredientRows = XLSX.utils.sheet_to_json(ingredientsSheet, { defval: '' });
  ingredientRows.forEach((row, index) => {
    const dayTypeRaw = getRowValue(row, ['Day Type', 'Day']);
    const mealName = String(getRowValue(row, ['Meal'])).trim();
    const ingredientName = String(getRowValue(row, ['Ingredient', 'Food', 'Food Name'])).trim();
    const gramsRaw = getRowValue(row, ['Quantity (g)', 'Grams', 'Amount (g)']);
    const unitsRaw = getRowValue(row, ['Quantity (units)', 'Quantity (unit)', 'Units', 'Quantity']);
    const gramsText = String(gramsRaw ?? '').trim();
    const unitsText = String(unitsRaw ?? '').trim();
    if (!gramsText && !unitsText) return;
    ingredientRowsFound += 1;

    const dietKey = dietKeyFromDayType(dayTypeRaw);
    const hasGrams = !!gramsText;
    const hasUnits = !hasGrams && !!unitsText;
    const validGrams = hasGrams && hasActualNumber(gramsRaw) && cleanNumber(gramsRaw) > 0;
    const validUnits = hasUnits && hasActualNumber(unitsRaw) && cleanNumber(unitsRaw) > 0;
    if (!dietKey || !mealName || !ingredientName || (!validGrams && !validUnits)) {
      throw new Error(`Meal Ingredients row ${index + 2} needs Day Type, Meal, Ingredient, and a positive Quantity (g) or Quantity (units).`);
    }

    const assumption = assumptions.get(normalizedFoodName(ingredientName));
    if (!assumption) {
      unmatchedFoods.push(ingredientName);
      return;
    }

    const quantity = validGrams ? cleanNumber(gramsRaw) : cleanNumber(unitsRaw);
    if (!validGrams && (assumption.format === 'legacy-serving' || normalizedFoodName(assumption.unitLabel) === 'g')) {
      throw new Error(`Meal Ingredients row ${index + 2}: ${ingredientName} must use Quantity (g). Add a countable Unit Label and Unit Weight (g) in Nutrition Assumptions to use units.`);
    }
    const grams = validGrams ? quantity : quantity * assumption.unitWeight;
    const factor = assumption.format === 'legacy-serving' ? grams / assumption.serving : grams / 100;
    const group = groupedMeals[dietKey];
    if (!group.has(mealName)) {
      group.set(mealName, {
        name: mealName,
        calories: 0,
        protein: 0,
        carbs: 0,
        fats: 0,
      foods: []
      });
    }
    const meal = group.get(mealName);
    meal.calories += assumption.calories * factor;
    meal.protein += assumption.protein * factor;
    meal.carbs += assumption.carbs * factor;
    meal.fats += assumption.fats * factor;
    const quantityLabel = validGrams
      ? `${fmtNumber(grams)} g`
      : `${fmtNumber(quantity)} ${assumption.unitLabel} (${fmtNumber(grams)} g)`;
    meal.foods.push({ name: assumption.name, quantity: quantityLabel });
  });

  if (!ingredientRowsFound) return null;
  if (unmatchedFoods.length) {
    throw new Error(`No Nutrition Assumptions match for: ${[...new Set(unmatchedFoods)].join(', ')}. Add each food with its serving basis and macros, then upload again.`);
  }

  const diets = {};
  for (const [dietKey, label] of [['training', 'Training Day'], ['rest', 'Rest Day']]) {
    const meals = [...groupedMeals[dietKey].values()].map(meal => ({
      name: meal.name,
      title: meal.foods.map(item => item.name).join(' + '),
      calories: meal.calories,
      protein: meal.protein,
      carbs: meal.carbs,
      fats: meal.fats,
      foodsText: meal.foods.map(item => `${item.quantity} ${item.name}`).join(', '),
      ingredients: meal.foods,
      eaten: false
    }));
    if (!meals.length) throw new Error(`${label} has no completed ingredient meals.`);
    diets[dietKey] = { label, meals };
  }
  return diets;
}

function parseDietWorkbook(workbook) {
  const calculatedDiets = parseIngredientWorkbook(workbook);
  if (calculatedDiets) return { diets: calculatedDiets, source: 'ingredients' };
  const requiredSheets = ['Training Day', 'Rest Day'];
  const newDiets = {};

  for (const sheetName of requiredSheets) {
    const sheet = findSheet(workbook, sheetName);
    if (!sheet) throw new Error(`Missing sheet: ${sheetName}. Found: ${workbook.SheetNames.join(', ')}`);

    const rows = XLSX.utils.sheet_to_json(sheet, { defval: '' });
    const meals = rows
      .map(row => {
        const name = String(getRowValue(row, ['Ingredients', 'Meal', 'Meal Name'])).trim();
        const caloriesRaw = getRowValue(row, ['Calories', 'Kcal', 'Calorie']);
        const proteinRaw = getRowValue(row, ['Protein', 'Protein (g)', 'Protein g']);
        const carbsRaw = getRowValue(row, ['Carbs', 'Carbohydrates', 'Carbs (g)', 'Carbs g']);
        const fatsRaw = getRowValue(row, ['Fat', 'Fats', 'Fat (g)', 'Fats (g)', 'Fat g']);
        const foodsText = String(getRowValue(row, ['Foods', 'Food', 'Ingredients'])).trim();
        const macros = [caloriesRaw, proteinRaw, carbsRaw, fatsRaw];

        return {
          name,
          title: name,
          calories: cleanNumber(caloriesRaw),
          protein: cleanNumber(proteinRaw),
          carbs: cleanNumber(carbsRaw),
          fats: cleanNumber(fatsRaw),
          foodsText,
          ingredients: splitFoods(foodsText).map(item => ({ name: item, quantity: '' })),
          hasCompleteMacros: macros.every(hasActualNumber),
          hasNonZeroMacros: macros.some(value => cleanNumber(value) > 0),
          eaten: false
        };
      })
      .filter(meal =>
        meal.name &&
        meal.name.toLowerCase() !== 'total' &&
        hasMeaningfulFoods(meal.foodsText) &&
        meal.hasCompleteMacros &&
        meal.hasNonZeroMacros
      )
      .map(({ hasCompleteMacros, hasNonZeroMacros, ...meal }) => meal);

    if (!meals.length) {
      throw new Error(`${sheetName} has no valid meals. Use columns: Meal, Calories, Protein, Carbs, Fat, Foods.`);
    }

    newDiets[sheetName === 'Training Day' ? 'training' : 'rest'] = {
      label: sheetName,
      meals
    };
  }

  return { diets: newDiets, source: 'simple' };
}

async function downloadDietTemplate() {
  if (!window.XLSX) {
    $('#uploadStatus').textContent = 'Template generator not loaded. Make sure you are online the first time.';
    return;
  }

  const headers = ['Ingredients', 'Calories', 'Protein', 'Carbs', 'Fat', 'Foods'];
  const optionalRows = Array.from({ length: 8 }, (_, index) => [
    `Ingredient title ${index + 1}`, '', '', '', '', ''
  ]);
  const workbook = XLSX.utils.book_new();

  ['Training Day', 'Rest Day'].forEach(sheetName => {
    const sheet = XLSX.utils.aoa_to_sheet([
      headers,
      ...optionalRows,
      ['TOTAL', '', '', '', '', '']
    ]);
    sheet['!cols'] = [
      { wch: 14 }, { wch: 12 }, { wch: 12 }, { wch: 12 }, { wch: 10 }, { wch: 56 }
    ];
    XLSX.utils.book_append_sheet(workbook, sheet, sheetName);
  });

  const assumptionSheet = XLSX.utils.aoa_to_sheet([
    ['Food', 'Unit Label', 'Unit Weight (g)', 'Calories', 'Protein', 'Carbs', 'Fat', 'Notes'],
    ['Chicken Breast', 'g', 1, 165, 31, 0, 3.6, 'Macros are per 100g. Enter grams.'],
    ['Rice (dry)', 'g', 1, 365, 7, 80, 0.7, 'Macros are per 100g. Enter grams.'],
    ['Oats', 'g', 1, 389, 17, 66, 7, 'Macros are per 100g. Enter grams.'],
    ['Egg Whites', 'g', 1, 52, 11, 0.7, 0.2, 'Macros are per 100g. Enter grams.'],
    ['Whole Egg', 'egg', 50, 144, 12.6, 0.8, 9.6, '1 egg = 50g. Use Quantity (units).'],
    ['Banana', 'banana', 118, 89, 1.1, 23, 0.3, '1 banana = 118g. Use Quantity (units).'],
    ['Whey Protein', 'scoop', 30, 400, 80, 10, 6.7, '1 scoop = 30g. Use 1 unit or 30g.']
  ]);
  assumptionSheet['!cols'] = [{ wch: 24 }, { wch: 14 }, { wch: 16 }, { wch: 12 }, { wch: 12 }, { wch: 12 }, { wch: 10 }, { wch: 42 }];
  XLSX.utils.book_append_sheet(workbook, assumptionSheet, 'Nutrition Assumptions');

  const ingredientsSheet = XLSX.utils.aoa_to_sheet([
    ['Day Type', 'Meal', 'Ingredient', 'Quantity (g)', 'Quantity (units)'],
    ['', '', '', '', ''],
    ['', '', '', '', ''],
    ['', '', '', '', ''],
    ['', '', '', '', ''],
    ['', '', '', '', ''],
    ['', '', '', '', ''],
    ['', '', '', '', ''],
    ['', '', '', '', '']
  ]);
  ingredientsSheet['!cols'] = [{ wch: 16 }, { wch: 16 }, { wch: 28 }, { wch: 14 }, { wch: 18 }];
  XLSX.utils.book_append_sheet(workbook, ingredientsSheet, 'Meal Ingredients');

  const notesSheet = XLSX.utils.aoa_to_sheet([
    ['Diet Template Instructions'],
    ['Option 1: Fill Training Day and Rest Day with calculated meal macros (the original simple format still works).'],
    ['Option 2: Fill Nutrition Assumptions, then add one row per ingredient in Meal Ingredients. The app calculates each meal automatically.'],
    ['Example: Training Day | Morning Chicken + Rice | Chicken Breast | 135 in Quantity (g). This calculates from the Chicken Breast row in Nutrition Assumptions.'],
    ['Countable food examples: Whole Egg + 2 in Quantity (units), Banana + 1 in Quantity (units). Their gram weights come from Nutrition Assumptions.'],
    ['Use exact food names from Nutrition Assumptions. Add new foods there before using them in Meal Ingredients.'],
    ['If both quantity columns are filled, Quantity (g) is used. Weight-based foods use grams; countable foods use their documented unit.'],
    ['For one scoop of whey, use 1 in Quantity (units) or 30 in Quantity (g). Change the Unit Weight only if your scoop differs.'],
    ['Blank ingredient rows are ignored. Sundays or workout data are not changed by a diet upload.']
  ]);
  notesSheet['!cols'] = [{ wch: 120 }];
  XLSX.utils.book_append_sheet(workbook, notesSheet, 'Template Notes');

  if (window.FitnessNative?.isNative) {
    try {
      await FitnessNative.exportFile(new Blob([XLSX.write(workbook, { bookType: 'xlsx', type: 'array' })], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), 'fitness-diet-template.xlsx');
    } catch (error) { alert('Export did not complete. Please try again.'); }
  } else XLSX.writeFile(workbook, 'fitness-diet-template.xlsx');
}

$('#downloadDietTemplate').addEventListener('click', downloadDietTemplate);

$('#dietUpload').addEventListener('change', async event => {
  const file = event.target.files?.[0];
  if (!file) return;

  if (!window.XLSX) {
    $('#uploadStatus').textContent = 'Excel parser not loaded. Make sure you are online the first time.';
    return;
  }

  try {
    const buffer = await file.arrayBuffer();
    const workbook = XLSX.read(buffer, { type: 'array' });
    const imported = parseDietWorkbook(workbook);
    const newDiets = imported.diets;

    data.previousArchive = {
      archivedAt: new Date().toISOString(),
      diets: structuredClone(data.diets),
      weights: structuredClone(data.weights)
    };

    data.diets = newDiets;
    data.activeDiet = 'training';
    data.water = 0;
    save();

    const trainingTotal = macrosForDiet(newDiets.training);
    const restTotal = macrosForDiet(newDiets.rest);
    const sourceText = imported.source === 'ingredients'
      ? 'Calculated from Nutrition Assumptions and Meal Ingredients'
      : 'Imported from the meal macro sheets';
    $('#uploadStatus').textContent =
      `${sourceText}: ${newDiets.training.meals.length} training meals (${fmtNumber(trainingTotal.calories)} kcal total) and ` +
      `${newDiets.rest.meals.length} rest meals (${fmtNumber(restTotal.calories)} kcal total). Previous diet is ready for PDF download.`;

    event.target.value = '';
    renderAll();
  } catch (err) {
    $('#uploadStatus').textContent = `Upload failed: ${err.message}`;
  }
});

function renderCalendar() {
  const y = calendarDate.getFullYear();
  const m = calendarDate.getMonth();
  const monthName = calendarDate.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
  const startOffset = (new Date(y, m, 1).getDay() + 6) % 7;
  const total = new Date(y, m + 1, 0).getDate();

  $('#monthLabel').textContent = monthName;

  let html = '';
  for (let i = 0; i < startOffset; i++) html += '<span></span>';

  for (let d = 1; d <= total; d++) {
    const key = toKey(new Date(y, m, d));
    html += `
      <button class="day-cell ${key === selectedDate ? 'selected' : ''}" data-date="${key}">
        <span>${d}</span>
        ${data.weights[key] ? `<span class="kg">${esc(data.weights[key])}</span>` : ''}
      </button>
    `;
  }

  $('#calendarGrid').innerHTML = html;
  $('#selectedDateLabel').textContent = selectedDate;
  $('#weightInput').value = data.weights[selectedDate] || '';

  $$('[data-date]').forEach(button => {
    button.addEventListener('click', () => {
      selectedDate = button.dataset.date;
      renderAll();
    });
  });
}

$('#prevMonth').addEventListener('click', () => {
  calendarDate = new Date(calendarDate.getFullYear(), calendarDate.getMonth() - 1, 1);
  renderAll();
});

$('#nextMonth').addEventListener('click', () => {
  calendarDate = new Date(calendarDate.getFullYear(), calendarDate.getMonth() + 1, 1);
  renderAll();
});

$('#saveWeight').addEventListener('click', () => {
  const value = $('#weightInput').value.trim();
  if (value) data.weights[selectedDate] = value;
  else delete data.weights[selectedDate];
  save();
  renderAll();
});

function renderProgress() {
  const weights = getWeightValues();
  const values = weights.map(item => item.value);
  const latest = weights.at(-1)?.value;
  const first = weights[0]?.value;
  const weekly = average(values.slice(-7));

  $('#latestWeight').textContent = latest ? `${latest.toFixed(1)} kg` : '-- kg';
  $('#weeklyAvg').textContent = weekly ? `${weekly.toFixed(1)} kg` : '-- kg';

  const change = latest && first ? latest - first : null;
  $('#weightChangeTop').textContent = change !== null ? `${change >= 0 ? '+' : ''}${change.toFixed(1)} kg` : '-- kg';
  $('#trendLatest').textContent = latest ? `${latest.toFixed(1)} kg` : '-- kg';

  const chartValues = values.slice(-21);
  const fallback = [90, 89.9, 89.7, 89.8, 89.4, 89.2, 89.0];
  const points = chartValues.length ? chartValues : fallback;
  const min = Math.min(...points);
  const max = Math.max(...points);

  $('#chartBars').innerHTML = points.map(value => {
    const height = max === min ? 50 : 18 + ((value - min) / (max - min)) * 120;
    return `<div style="height:${height}px" title="${value} kg"></div>`;
  }).join('');

  if (values.length >= 2) {
    const lastChange = values.at(-1) - values.at(-2);
    $('#trendText').textContent = `Latest change: ${lastChange >= 0 ? '+' : ''}${lastChange.toFixed(1)} kg from previous entry.`;
  } else {
    $('#trendText').textContent = 'Add at least two weigh-ins to see your real body-weight trend.';
  }

  $('#weightHistory').innerHTML = weights.slice(-14).reverse().map(item => `
    <div class="history-row">
      <span>${esc(item.date)}</span>
      <strong>${item.value.toFixed(1)} kg</strong>
    </div>
  `).join('') || '<p class="muted">No weight entries yet.</p>';
}

function trainingForDate(date) {
  const target = startOfDay(date);
  if (target.getDay() === 1) {
    return { workout: 'Off', off: true };
  }

  const start = fromKey(data.trainingStartDate || TRAINING_ANCHOR_KEY);
  let cursor = start;
  let sequenceOffset = 0;

  while (cursor < target) {
    cursor = addDays(cursor, 1);
    if (cursor.getDay() !== 1) sequenceOffset += 1;
  }

  while (cursor > target) {
    cursor = addDays(cursor, -1);
    if (cursor.getDay() !== 1) sequenceOffset -= 1;
  }

  const index = positiveModulo(sequenceOffset, trainingCycle.length);
  return {
    workout: trainingCycle[index],
    cycleDay: index + 1,
    off: false
  };
}

function renderTraining() {
  if (!$('#trainingList')) return;

  const today = startOfDay(new Date());
  const start = fromKey(data.trainingStartDate || TRAINING_ANCHOR_KEY);
  const todayKey = toKey(today);
  const current = trainingForDate(today);

  $('#trainingToday').textContent = current.off ? 'Off today' : current.workout;
  $('#trainingStartLabel').textContent = start.toLocaleDateString('en-GB', {
    weekday: 'short',
    day: '2-digit',
    month: 'short'
  });

  $('#trainingList').innerHTML = Array.from({ length: 21 }, (_, index) => {
    const date = addDays(today, index);
    const item = trainingForDate(date);
    const key = toKey(date);
    const isToday = key === todayKey;
    return `
      <div class="training-day ${item.off ? 'off' : ''} ${isToday ? 'today' : ''}">
        <div class="training-date">
          <span>${date.toLocaleDateString('en-GB', { weekday: 'short' })}</span>
          <strong>${date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}</strong>
        </div>
        <div class="training-main">
          <h3>${esc(item.workout)}</h3>
        </div>
      </div>
    `;
  }).join('');
}

function dietToPdfText(diets) {
  const lines = [];
  for (const [key, diet] of Object.entries(diets)) {
    lines.push(key === 'training' ? 'Training Day' : 'Rest Day');
    lines.push('');
    diet.meals.forEach(meal => {
      const m = macrosForMeal(meal);
      lines.push(`${meal.title || meal.name}: ${meal.foodsText}`);
      lines.push(`  ${fmtNumber(m.calories)} kcal | P ${fmtNumber(m.protein)}g | C ${fmtNumber(m.carbs)}g | F ${fmtNumber(m.fats)}g`);
    });
    const total = macrosForDiet(diet);
    lines.push(`TOTAL: ${fmtNumber(total.calories)} kcal | P ${fmtNumber(total.protein)}g | C ${fmtNumber(total.carbs)}g | F ${fmtNumber(total.fats)}g`);
    lines.push('');
  }
  return lines;
}

async function downloadPreviousPdf() {
  if (!data.previousArchive) return;

  const archive = data.previousArchive;
  const weights = Object.entries(archive.weights || {}).sort(([a], [b]) => a.localeCompare(b));

  if (!window.jspdf?.jsPDF) {
    alert('PDF generator not loaded. Make sure you are online the first time.');
    return;
  }

  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();
  let y = 14;

  function line(text, size = 10) {
    doc.setFontSize(size);
    const wrapped = doc.splitTextToSize(String(text), 180);
    wrapped.forEach(part => {
      if (y > 280) {
        doc.addPage();
        y = 14;
      }
      doc.text(part, 14, y);
      y += 6;
    });
  }

  line('Previous Diet + Body Weight Trend', 16);
  line(`Archived: ${new Date(archive.archivedAt).toLocaleString()}`, 10);
  line('');

  dietToPdfText(archive.diets).forEach(text => line(text, text.endsWith('Day') ? 13 : 10));

  line('Body Weight Trend', 14);
  if (weights.length) {
    const parsed = weights.map(([date, value]) => [date, parseFloat(value)]).filter(([, v]) => !Number.isNaN(v));
    const first = parsed[0]?.[1];
    const latest = parsed.at(-1)?.[1];
    if (first && latest) line(`Change: ${(latest - first).toFixed(1)} kg`);
    parsed.forEach(([date, value]) => line(`${date}: ${value.toFixed(1)} kg`));
  } else {
    line('No body-weight entries were available in the archive.');
  }

  if (window.FitnessNative?.isNative) {
    try { await FitnessNative.exportFile(doc.output('blob'), 'previous-diet-and-weight-trend.pdf'); }
    catch (error) { alert('Export did not complete. Please try again.'); }
  } else doc.save('previous-diet-and-weight-trend.pdf');
}

$('#downloadPreviousPdf').addEventListener('click', downloadPreviousPdf);

function renderAll() {
  renderDashboard();
  renderDiet();
  renderCalendar();
  renderProgress();
  renderTraining();
}

function renderDashboard() {
  const diet = data.diets[data.activeDiet];
  const consumed = macrosForCheckedMeals(diet);
  const total = macrosForDiet(diet);
  const weights = getWeightValues();
  const latest = weights.at(-1)?.value;
  $('#dashMeals').textContent = `${diet.meals.filter(meal => meal.eaten).length}/${diet.meals.length}`;
  $('#dashWeight').textContent = latest ? `${latest.toFixed(1)} kg` : '—';
  $('#dashWater').textContent = `${data.water.toFixed(1)} L`;
  $('#dashTraining').textContent = trainingForDate(new Date()).workout;
  $('#dashCalories').textContent = `${fmtNumber(consumed.calories)}/${fmtNumber(total.calories)}`;
  $('#dashProtein').textContent = `${fmtNumber(consumed.protein)}/${fmtNumber(total.protein)}g`;
  $('#dashCarbs').textContent = `${fmtNumber(consumed.carbs)}/${fmtNumber(total.carbs)}g`;
  $('#dashFats').textContent = `${fmtNumber(consumed.fats)}/${fmtNumber(total.fats)}g`;
}

ensureDataShape();
renderAll();

if ('serviceWorker' in navigator && !window.FitnessNative?.isNative) {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}
