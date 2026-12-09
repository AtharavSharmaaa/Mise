import { useState } from 'react';
import { X, Sparkles, Check } from 'lucide-react';
import { parseIngredientLine, parseRecipeText } from '../utils/parser';

export default function SmartPasteModal({ isOpen, onClose, onSaveRecipe }) {
  const [rawText, setRawText] = useState('');
  const [title, setTitle] = useState('');
  const [servings, setServings] = useState(2);
  const [prepTime, setPrepTime] = useState('10 mins');
  const [cookTime, setCookTime] = useState('15 mins');
  const [tagsInput, setTagsInput] = useState('');
  const [ingredientsText, setIngredientsText] = useState('');
  const [stepsText, setStepsText] = useState('');
  const [hasParsed, setHasParsed] = useState(false);

  if (!isOpen) return null;

  const applyParsedData = (textToParse) => {
    const parsed = parseRecipeText(textToParse);
    setTitle(parsed.title);
    setServings(parsed.servings || 2);
    setPrepTime(parsed.prepTime || '10 mins');
    setCookTime(parsed.cookTime || '15 mins');
    setTagsInput((parsed.tags || []).join(', '));

    const formattedIngredients = parsed.ingredients
      .map((ing) =>
        [ing.quantity !== null ? ing.quantity : '', ing.unit, ing.name]
          .filter(Boolean)
          .join(' ')
      )
      .join('\n');

    setIngredientsText(formattedIngredients);
    setStepsText(parsed.steps.join('\n'));
    setHasParsed(true);
  };

  const handleReset = () => {
    setRawText('');
    setTitle('');
    setServings(2);
    setPrepTime('10 mins');
    setCookTime('15 mins');
    setTagsInput('');
    setIngredientsText('');
    setStepsText('');
    setHasParsed(false);
  };

  const handleSave = (event) => {
    event.preventDefault();
    const cleanTitle = title.trim() || 'Untitled Recipe';

    const parsedIngredients = ingredientsText
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line, idx) => parseIngredientLine(line, idx))
      .filter(Boolean);

    const parsedSteps = stepsText
      .split(/\r?\n/)
      .map((line) => line.replace(/^(?:step\s*)?\d+[.):-]\s*/i, '').trim())
      .filter(Boolean);

    const parsedTags = tagsInput
      .split(',')
      .map((tag) => tag.trim().toLowerCase().replace(/^#/, ''))
      .filter(Boolean);

    const newRecipe = {
      id: `recipe-${Date.now()}`,
      title: cleanTitle,
      servings: Number(servings) > 0 ? Number(servings) : 2,
      prepTime: prepTime.trim() || '10 mins',
      cookTime: cookTime.trim() || '15 mins',
      tags: parsedTags.length > 0 ? parsedTags : ['custom'],
      ingredients: parsedIngredients,
      steps: parsedSteps,
    };

    onSaveRecipe(newRecipe);
    handleReset();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#140F0C]/70 p-0 backdrop-blur-xs sm:items-center sm:p-4">
      <div className="flex max-h-[92vh] w-full max-w-xl flex-col overflow-hidden rounded-t-3xl border border-[#E6DDD0] bg-[#FAF6F0] shadow-2xl sm:rounded-3xl dark:border-[#322923] dark:bg-[#1E1814]">
        <div className="flex items-center justify-between border-b border-[#E6DDD0] bg-[#FFFDF9] px-5 py-4 dark:border-[#322923] dark:bg-[#231D19]">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#C85A17]/12 text-[#C85A17] dark:bg-[#E87A35]/15 dark:text-[#E87A35]">
              <Sparkles className="h-4 w-4" />
            </span>
            <div>
              <h2 className="font-serif text-base font-bold text-[#1E1915] dark:text-[#F5EFE6]">
                Smart Paste Recipe
              </h2>
              <p className="text-xs text-[#7D7064] dark:text-[#9A8C7E]">
                Paste recipe text to auto-split ingredients & steps
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-xl p-2 text-[#8A7D70] transition hover:bg-[#F4ECE1] hover:text-[#1E1915] dark:hover:bg-[#2E2621] dark:hover:text-[#F5EFE6]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          <div>
            <label
              htmlFor="raw-recipe-paste"
              className="mb-1.5 block text-[11px] font-bold tracking-wider text-[#5E5247] uppercase dark:text-[#C5B8AA]"
            >
              1. Paste Raw Recipe Text
            </label>

            <textarea
              id="raw-recipe-paste"
              rows={5}
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              placeholder="Paste recipe title, ingredients, and steps..."
              className="w-full rounded-2xl border border-[#DFD4C5] bg-[#FFFDF9] p-3 text-sm text-[#1E1915] placeholder:text-[#A39688] focus:border-[#C85A17] focus:outline-hidden dark:border-[#3A3029] dark:bg-[#251F1B] dark:text-[#F5EFE6] dark:placeholder:text-[#6E6257] dark:focus:border-[#E87A35]"
            />

            <div className="mt-2.5 flex items-center gap-2">
              <button
                type="button"
                onClick={() => applyParsedData(rawText)}
                disabled={!rawText.trim()}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#26201B] px-4 py-2.5 text-xs font-semibold text-[#FAF6F0] transition hover:bg-[#3A312A] disabled:cursor-not-allowed disabled:opacity-40 dark:bg-[#362D27] dark:text-[#F5EFE6] dark:hover:bg-[#443931]"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#E87A35]" />
                Parse into Structured Recipe
              </button>

              {(rawText || hasParsed) && (
                <button
                  type="button"
                  onClick={handleReset}
                  className="rounded-xl border border-[#DFD4C5] bg-[#FFFDF9] px-3.5 py-2.5 text-xs font-semibold text-[#6E6257] hover:bg-[#F4ECE1] dark:border-[#3A3029] dark:bg-[#251F1B] dark:text-[#A89B8E] dark:hover:bg-[#2E2621]"
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          <form
            id="smart-paste-form"
            onSubmit={handleSave}
            className="space-y-3 border-t border-[#E6DDD0] pt-4 dark:border-[#322923]"
          >
            <p className="text-[11px] font-bold tracking-wider text-[#5E5247] uppercase dark:text-[#C5B8AA]">
              2. Review & Save
            </p>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#6E6257] dark:text-[#A89B8E]">
                Recipe Title
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Recipe name"
                className="w-full rounded-xl border border-[#DFD4C5] bg-[#FFFDF9] px-3 py-2 font-serif text-sm font-semibold text-[#1E1915] focus:border-[#C85A17] focus:outline-hidden dark:border-[#3A3029] dark:bg-[#251F1B] dark:text-[#F5EFE6] dark:focus:border-[#E87A35]"
              />
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-[#6E6257] dark:text-[#A89B8E]">
                  Servings
                </label>
                <input
                  type="number"
                  min="1"
                  max="50"
                  value={servings}
                  onChange={(e) => setServings(e.target.value)}
                  className="w-full rounded-xl border border-[#DFD4C5] bg-[#FFFDF9] px-3 py-2 font-mono text-sm text-[#1E1915] focus:border-[#C85A17] focus:outline-hidden dark:border-[#3A3029] dark:bg-[#251F1B] dark:text-[#F5EFE6] dark:focus:border-[#E87A35]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[#6E6257] dark:text-[#A89B8E]">
                  Prep Time
                </label>
                <input
                  type="text"
                  value={prepTime}
                  onChange={(e) => setPrepTime(e.target.value)}
                  className="w-full rounded-xl border border-[#DFD4C5] bg-[#FFFDF9] px-3 py-2 font-mono text-sm text-[#1E1915] focus:border-[#C85A17] focus:outline-hidden dark:border-[#3A3029] dark:bg-[#251F1B] dark:text-[#F5EFE6] dark:focus:border-[#E87A35]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[#6E6257] dark:text-[#A89B8E]">
                  Cook Time
                </label>
                <input
                  type="text"
                  value={cookTime}
                  onChange={(e) => setCookTime(e.target.value)}
                  className="w-full rounded-xl border border-[#DFD4C5] bg-[#FFFDF9] px-3 py-2 font-mono text-sm text-[#1E1915] focus:border-[#C85A17] focus:outline-hidden dark:border-[#3A3029] dark:bg-[#251F1B] dark:text-[#F5EFE6] dark:focus:border-[#E87A35]"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#6E6257] dark:text-[#A89B8E]">
                Tags (comma separated)
              </label>
              <input
                type="text"
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                placeholder="vegetarian, quick, skillet"
                className="w-full rounded-xl border border-[#DFD4C5] bg-[#FFFDF9] px-3 py-2 text-sm text-[#1E1915] focus:border-[#C85A17] focus:outline-hidden dark:border-[#3A3029] dark:bg-[#251F1B] dark:text-[#F5EFE6] dark:focus:border-[#E87A35]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#6E6257] dark:text-[#A89B8E]">
                Ingredients (one per line)
              </label>
              <textarea
                rows={4}
                value={ingredientsText}
                onChange={(e) => setIngredientsText(e.target.value)}
                placeholder="One ingredient per line..."
                className="w-full rounded-xl border border-[#DFD4C5] bg-[#FFFDF9] p-2.5 font-mono text-xs leading-relaxed text-[#1E1915] focus:border-[#C85A17] focus:outline-hidden dark:border-[#3A3029] dark:bg-[#251F1B] dark:text-[#F5EFE6] dark:focus:border-[#E87A35]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#6E6257] dark:text-[#A89B8E]">
                Steps (one per line)
              </label>
              <textarea
                rows={4}
                value={stepsText}
                onChange={(e) => setStepsText(e.target.value)}
                placeholder="One instruction step per line..."
                className="w-full rounded-xl border border-[#DFD4C5] bg-[#FFFDF9] p-2.5 text-sm text-[#1E1915] focus:border-[#C85A17] focus:outline-hidden dark:border-[#3A3029] dark:bg-[#251F1B] dark:text-[#F5EFE6] dark:focus:border-[#E87A35]"
              />
            </div>
          </form>
        </div>

        <div className="border-t border-[#E6DDD0] bg-[#FFFDF9] px-5 py-3.5 dark:border-[#322923] dark:bg-[#231D19]">
          <button
            type="submit"
            form="smart-paste-form"
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#C85A17] px-4 py-3 text-sm font-bold text-white shadow-xs transition hover:bg-[#B24E12] active:scale-[0.99] dark:bg-[#E87A35] dark:text-[#181310] dark:hover:bg-[#F28B49]"
          >
            <Check className="h-4 w-4" />
            Save Recipe to Mise
          </button>
        </div>
      </div>
    </div>
  );
}