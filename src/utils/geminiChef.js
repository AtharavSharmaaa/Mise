const API_KEY_STORAGE_KEY = 'mise_gemini_api_key_v1';
const MODEL_STORAGE_KEY = 'mise_gemini_model_v1';
const DEFAULT_GEMINI_MODEL = 'gemini-3.5-flash-lite';

export function getSavedApiKey() {
  const envKey = import.meta.env.VITE_GEMINI_API_KEY;
  if (typeof envKey === 'string' && envKey.trim()) {
    return envKey.trim();
  }
  try {
    return (window.localStorage.getItem(API_KEY_STORAGE_KEY) || '').trim();
  } catch {
    return '';
  }
}

export function saveApiKey(key) {
  try {
    const cleaned = String(key || '').trim();
    if (cleaned) {
      window.localStorage.setItem(API_KEY_STORAGE_KEY, cleaned);
    } else {
      window.localStorage.removeItem(API_KEY_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

export function getSavedModel() {
  const envModel = import.meta.env.VITE_GEMINI_MODEL;
  if (typeof envModel === 'string' && envModel.trim()) {
    return envModel.trim();
  }
  try {
    return (
      window.localStorage.getItem(MODEL_STORAGE_KEY) || DEFAULT_GEMINI_MODEL
    ).trim();
  } catch {
    return DEFAULT_GEMINI_MODEL;
  }
}

export function saveModel(model) {
  try {
    const cleaned = String(model || '').trim();
    if (cleaned) {
      window.localStorage.setItem(MODEL_STORAGE_KEY, cleaned);
    } else {
      window.localStorage.removeItem(MODEL_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

function buildRecipeContext(activeRecipe, scale = 1) {
  if (!activeRecipe) {
    return 'No single recipe is currently open; the user is browsing their kitchen organizer.';
  }

  const ingList = (activeRecipe.ingredients || [])
    .map((ing) => {
      const qty =
        ing.quantity !== null &&
        ing.quantity !== undefined &&
        !Number.isNaN(Number(ing.quantity))
          ? Number((Number(ing.quantity) * scale).toFixed(2))
          : '';
      return `- ${[qty, ing.unit, ing.name].filter(Boolean).join(' ')}`;
    })
    .join('\n');

  const stepList = (activeRecipe.steps || [])
    .map((step, i) => `${i + 1}. ${step}`)
    .join('\n');

  return [
    `Active Recipe: ${activeRecipe.title}`,
    `Multiplier: ${scale}x (Base servings: ${activeRecipe.servings || 2})`,
    `Ingredients:\n${ingList || 'None listed'}`,
    `Steps:\n${stepList || 'None listed'}`,
  ].join('\n');
}

export async function askChefAssistant({
  messages,
  activeRecipe = null,
  scale = 1,
  apiKeyOverride = '',
  modelOverride = '',
}) {
  const apiKey = (apiKeyOverride || getSavedApiKey()).trim();
  if (!apiKey) {
    throw new Error(
      'Add your Gemini API key in a .env file as VITE_GEMINI_API_KEY=... or paste it in Chef AI settings.'
    );
  }

  const model = (modelOverride || getSavedModel() || DEFAULT_GEMINI_MODEL).trim();

  const systemInstruction = [
    'You are Sous Chef inside Mise, a personal kitchen organizer app.',
    'Give practical, direct, encouraging cooking help: ingredient substitutions, measurement conversions, heat/timing adjustments, and quick dish rescues.',
    'Keep answers scannable and concise so someone standing by a stove can read them fast.',
    '',
    buildRecipeContext(activeRecipe, scale),
  ].join('\n');

  const contents = messages.map((msg) => ({
    role: msg.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: msg.content }],
  }));

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      systemInstruction: {
        parts: [{ text: systemInstruction }],
      },
      contents,
    }),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const errMsg =
      data?.error?.message || `Gemini API error (${response.status})`;
    throw new Error(errMsg);
  }

  const replyText =
    data?.candidates?.[0]?.content?.parts
      ?.map((part) => part.text || '')
      .join('')
      .trim() || 'No response returned.';

  return replyText;
}