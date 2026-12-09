const COMMON_FRACTIONS = [
  { value: 0.125, label: '1/8' },
  { value: 0.25, label: '1/4' },
  { value: 0.3333, label: '1/3' },
  { value: 0.375, label: '3/8' },
  { value: 0.5, label: '1/2' },
  { value: 0.625, label: '5/8' },
  { value: 0.6667, label: '2/3' },
  { value: 0.75, label: '3/4' },
  { value: 0.875, label: '7/8' },
];

export function formatScaledQuantity(rawNumber) {
  if (rawNumber === null || rawNumber === undefined || Number.isNaN(Number(rawNumber))) {
    return '';
  }

  const num = Number(rawNumber);
  if (num === 0) return '0';

  const whole = Math.floor(num);
  const remainder = num - whole;

  const matchedFraction = COMMON_FRACTIONS.find(
    (item) => Math.abs(remainder - item.value) < 0.03
  );

  if (matchedFraction) {
    if (whole === 0) {
      return matchedFraction.label;
    }
    return `${whole} ${matchedFraction.label}`;
  }

  if (Math.abs(remainder) < 0.03) {
    return String(whole);
  }

  if (Math.abs(remainder - 1) < 0.03) {
    return String(whole + 1);
  }

  return String(Number(num.toFixed(1)));
}

export function scaleIngredients(ingredients = [], scale = 1) {
  const safeScale = Number(scale) > 0 ? Number(scale) : 1;

  return ingredients.map((ing) => {
    if (ing.quantity === null || ing.quantity === undefined || Number.isNaN(Number(ing.quantity))) {
      return {
        ...ing,
        scaledQuantity: null,
        formattedQuantity: '',
      };
    }

    const scaledValue = Number(ing.quantity) * safeScale;
    return {
      ...ing,
      scaledQuantity: scaledValue,
      formattedQuantity: formatScaledQuantity(scaledValue),
    };
  });
}

export function formatIngredientLine(ingredient, scale = 1) {
  const scaled = scaleIngredients([ingredient], scale)[0];
  const parts = [
    scaled.formattedQuantity,
    scaled.unit ? scaled.unit.trim() : '',
    scaled.name ? scaled.name.trim() : '',
  ].filter(Boolean);

  return parts.join(' ');
}