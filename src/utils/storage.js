import { STARTER_RECIPES } from '../data/starterRecipes';

const STORAGE_KEY = 'mise_recipes_v1';

export function loadRecipes() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(STARTER_RECIPES));
      return STARTER_RECIPES;
    }

    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return STARTER_RECIPES;
    }

    return parsed;
  } catch {
    return STARTER_RECIPES;
  }
}

export function saveRecipes(recipes) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(recipes));
  } catch (error) {
    console.error('Failed to save recipes to localStorage:', error);
  }
}

export function exportRecipesToJson(recipes) {
  const payload = {
    app: 'Mise',
    version: 1,
    exportedAt: new Date().toISOString(),
    recipes,
  };

  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const dateStamp = new Date().toISOString().slice(0, 10);

  link.href = url;
  link.download = `mise-recipes-backup-${dateStamp}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export async function importRecipesFromJsonFile(file) {
  const text = await file.text();
  const parsed = JSON.parse(text);

  const candidateList = Array.isArray(parsed)
    ? parsed
    : Array.isArray(parsed?.recipes)
      ? parsed.recipes
      : null;

  if (!candidateList) {
    throw new Error('Invalid backup format: expected a recipes list.');
  }

  const normalized = candidateList
    .filter((item) => item && typeof item.title === 'string' && item.title.trim().length > 0)
    .map((item, index) => ({
      id: typeof item.id === 'string' && item.id.trim()
        ? item.id
        : `imported-${Date.now()}-${index}`,
      title: item.title.trim(),
      servings: Number(item.servings) > 0 ? Number(item.servings) : 2,
      prepTime: typeof item.prepTime === 'string' ? item.prepTime : '10 mins',
      cookTime: typeof item.cookTime === 'string' ? item.cookTime : '15 mins',
      tags: Array.isArray(item.tags)
        ? item.tags.map((t) => String(t).trim().toLowerCase()).filter(Boolean)
        : [],
      ingredients: Array.isArray(item.ingredients)
        ? item.ingredients.map((ing, ingIdx) => ({
            id: typeof ing.id === 'string' ? ing.id : `ing-${Date.now()}-${index}-${ingIdx}`,
            quantity:
              ing.quantity === null || ing.quantity === undefined || ing.quantity === ''
                ? null
                : Number(ing.quantity),
            unit: typeof ing.unit === 'string' ? ing.unit : '',
            name: typeof ing.name === 'string' ? ing.name : String(ing || ''),
          }))
        : [],
      steps: Array.isArray(item.steps)
        ? item.steps.map((s) => String(s).trim()).filter(Boolean)
        : [],
    }));

  if (normalized.length === 0) {
    throw new Error('No valid recipes found in that JSON file.');
  }

  return normalized;
}