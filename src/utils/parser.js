const UNICODE_FRACTIONS = {
  '½': 0.5,
  '⅓': 1 / 3,
  '⅔': 2 / 3,
  '¼': 0.25,
  '¾': 0.75,
  '⅕': 0.2,
  '⅖': 0.4,
  '⅗': 0.6,
  '⅘': 0.8,
  '⅙': 1 / 6,
  '⅚': 5 / 6,
  '⅛': 0.125,
  '⅜': 0.375,
  '⅝': 0.625,
  '⅞': 0.875,
};

const KNOWN_UNITS = new Set([
  'g',
  'gram',
  'grams',
  'kg',
  'kilogram',
  'kilograms',
  'ml',
  'milliliter',
  'milliliters',
  'l',
  'liter',
  'liters',
  'tsp',
  'teaspoon',
  'teaspoons',
  'tbsp',
  'tablespoon',
  'tablespoons',
  'cup',
  'cups',
  'oz',
  'ounce',
  'ounces',
  'lb',
  'lbs',
  'pound',
  'pounds',
  'pinch',
  'pinches',
  'dash',
  'clove',
  'cloves',
  'slice',
  'slices',
  'piece',
  'pieces',
  'stalk',
  'stalks',
  'sprig',
  'sprigs',
  'can',
  'cans',
  'pack',
  'packet',
  'packets',
  'small',
  'medium',
  'large',
]);

function normalizeUnicodeFractions(text) {
  let result = text;
  for (const [char, val] of Object.entries(UNICODE_FRACTIONS)) {
    result = result.replaceAll(char, ` ${val} `);
  }
  return result.replace(/\s+/g, ' ').trim();
}

function parseLeadingNumber(tokenStr) {
  const cleaned = normalizeUnicodeFractions(tokenStr);

  // Match mixed fraction e.g. "1 1/2"
  const mixedMatch = cleaned.match(/^(\d+)\s+(\d+)\/(\d+)$/);
  if (mixedMatch) {
    const whole = Number(mixedMatch[1]);
    const num = Number(mixedMatch[2]);
    const den = Number(mixedMatch[3]);
    if (den !== 0) return whole + num / den;
  }

  // Match simple fraction e.g. "1/2"
  const fracMatch = cleaned.match(/^(\d+)\/(\d+)$/);
  if (fracMatch) {
    const num = Number(fracMatch[1]);
    const den = Number(fracMatch[2]);
    if (den !== 0) return num / den;
  }

  // Match decimal or integer e.g. "200" or "1.5"
  if (/^\d+(\.\d+)?$/.test(cleaned)) {
    return Number(cleaned);
  }

  return null;
}

export function parseIngredientLine(rawLine, index = 0) {
  const cleanedLine = normalizeUnicodeFractions(
    rawLine.replace(/^[-*•·]\s*/, '').trim()
  );

  if (!cleanedLine) {
    return null;
  }

  // Match leading quantity (e.g. "1 1/2", "1/2", "200", "1.5") optionally glued to unit ("200g")
  const match = cleanedLine.match(
    /^((?:\d+\s+\d+\/\d+)|(?:\d+\/\d+)|(?:\d+(?:\.\d+)?))\s*([a-zA-Z]+)?\s*(.*)$/
  );

  if (!match) {
    return {
      id: `ing-${Date.now()}-${index}`,
      quantity: null,
      unit: '',
      name: cleanedLine,
    };
  }

  const rawQty = match[1];
  const firstWord = (match[2] || '').trim();
  const rest = (match[3] || '').trim();
  const quantity = parseLeadingNumber(rawQty);

  if (quantity === null) {
    return {
      id: `ing-${Date.now()}-${index}`,
      quantity: null,
      unit: '',
      name: cleanedLine,
    };
  }

  const normalizedUnit = firstWord.toLowerCase().replace(/\.$/, '');
  if (normalizedUnit && KNOWN_UNITS.has(normalizedUnit)) {
    return {
      id: `ing-${Date.now()}-${index}`,
      quantity,
      unit: firstWord,
      name: rest || firstWord,
    };
  }

  const combinedName = [firstWord, rest].filter(Boolean).join(' ').trim();
  return {
    id: `ing-${Date.now()}-${index}`,
    quantity,
    unit: '',
    name: combinedName,
  };
}

function isIngredientsHeader(line) {
  return /^(ingredients|what you need|for the)\s*:?\s*$/i.test(line.trim());
}

function isStepsHeader(line) {
  return /^(instructions|steps|method|directions|preparation|how to make)\s*:?\s*$/i.test(
    line.trim()
  );
}

export function parseRecipeText(rawText) {
  const lines = String(rawText || '')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (lines.length === 0) {
    return {
      title: '',
      servings: 2,
      prepTime: '10 mins',
      cookTime: '15 mins',
      tags: ['imported'],
      ingredients: [],
      steps: [],
    };
  }

  let title = 'Untitled Recipe';
  let startIndex = 0;

  if (!isIngredientsHeader(lines[0]) && !isStepsHeader(lines[0])) {
    title = lines[0].replace(/^#+\s*/, '').trim();
    startIndex = 1;
  }

  let mode = 'auto';
  const rawIngredientLines = [];
  const rawStepLines = [];

  for (let i = startIndex; i < lines.length; i += 1) {
    const line = lines[i];

    if (isIngredientsHeader(line)) {
      mode = 'ingredients';
      continue;
    }
    if (isStepsHeader(line)) {
      mode = 'steps';
      continue;
    }

    if (mode === 'ingredients') {
      rawIngredientLines.push(line);
      continue;
    }

    if (mode === 'steps') {
      rawStepLines.push(line);
      continue;
    }

    // Auto mode heuristic when no explicit section headers exist:
    // Numbered sentences or long action lines go to steps; short quantity/bullet lines go to ingredients.
    const looksLikeNumberedStep = /^\d+[.)]\s+[A-Za-z]/.test(line);
    const startsWithQuantity =
      /^((?:\d+\s+\d+\/\d+)|(?:\d+\/\d+)|(?:\d+(?:\.\d+)?)|[½⅓⅔¼¾⅛⅜⅝⅞])/.test(line);
    const startsWithBullet = /^[-*•·]\s+/.test(line);

    if (looksLikeNumberedStep || (!startsWithQuantity && !startsWithBullet && line.length > 55)) {
      rawStepLines.push(line);
    } else {
      rawIngredientLines.push(line);
    }
  }

  const ingredients = rawIngredientLines
    .map((line, idx) => parseIngredientLine(line, idx))
    .filter(Boolean);

  const steps = rawStepLines
    .map((line) => line.replace(/^(?:step\s*)?\d+[.):-]\s*/i, '').trim())
    .filter(Boolean);

  return {
    title,
    servings: 2,
    prepTime: '10 mins',
    cookTime: '15 mins',
    tags: ['imported'],
    ingredients,
    steps,
  };
}