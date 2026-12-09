import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Flame,
  Clock,
  Users,
  Check,
  RotateCcw,
  ChefHat,
} from 'lucide-react';
import { scaleIngredients } from '../utils/scaler';

const SCALE_OPTIONS = [0.5, 1, 2, 3];

export default function RecipeDetail({
  recipe,
  onBack,
  onOpenCookMode,
  onAskChef,
}) {
  const [scale, setScale] = useState(1);
  const [checkedIngredients, setCheckedIngredients] = useState({});
  const [checkedSteps, setCheckedSteps] = useState({});

  useEffect(() => {
    setScale(1);
    setCheckedIngredients({});
    setCheckedSteps({});
  }, [recipe?.id]);

  if (!recipe) return null;

  const baseServings = Number(recipe.servings) > 0 ? Number(recipe.servings) : 2;
  const scaledServings = Number((baseServings * scale).toFixed(1));
  const scaledIngredients = scaleIngredients(recipe.ingredients || [], scale);

  const toggleIngredient = (id) => {
    setCheckedIngredients((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleStep = (index) => {
    setCheckedSteps((prev) => ({ ...prev, [index]: !prev[index] }));
  };

  const resetChecks = () => {
    setCheckedIngredients({});
    setCheckedSteps({});
  };

  return (
    <div className="space-y-5 pb-32">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#E6DDD0] bg-[#FFFDF9] px-3.5 py-2 text-sm font-semibold text-[#3C332C] shadow-2xs transition hover:border-[#C85A17]/50 hover:bg-[#F7F1E8] dark:border-[#322923] dark:bg-[#231D19] dark:text-[#E7DDD0] dark:hover:bg-[#2C241F]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onAskChef?.(recipe, scale)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#3D7A57]/35 bg-[#3D7A57]/12 px-3 py-2 text-xs font-semibold text-[#285A3D] transition hover:bg-[#3D7A57]/20 dark:border-[#58A377]/35 dark:bg-[#58A377]/15 dark:text-[#7CD09E]"
          >
            <ChefHat className="h-3.5 w-3.5" />
            Ask Sous Chef
          </button>

          <button
            type="button"
            onClick={resetChecks}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E6DDD0] bg-[#FFFDF9] px-3 py-2 text-xs font-semibold text-[#6E6257] transition hover:bg-[#F7F1E8] dark:border-[#322923] dark:bg-[#231D19] dark:text-[#A89B8E] dark:hover:bg-[#2C241F]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>
      </div>

      <section className="rounded-3xl border border-[#E6DDD0] bg-[#FFFDF9] p-5 shadow-[0_4px_20px_-8px_rgba(44,30,18,0.1)] sm:p-6 dark:border-[#322923] dark:bg-[#231D19] dark:shadow-none">
        <div className="flex flex-wrap items-center gap-1.5">
          {(recipe.tags || []).map((tag) => (
            <span
              key={tag}
              className="rounded-full border border-[#C85A17]/25 bg-[#C85A17]/10 px-2.5 py-0.5 text-xs font-semibold text-[#A8470F] dark:border-[#E87A35]/30 dark:bg-[#E87A35]/15 dark:text-[#F49B62]"
            >
              #{tag}
            </span>
          ))}
        </div>

        <h1 className="mt-3 font-serif text-2xl leading-tight font-bold tracking-tight text-[#1E1915] sm:text-3xl dark:text-[#F5EFE6]">
          {recipe.title}
        </h1>

        <div className="mt-3.5 flex flex-wrap items-center gap-2.5 font-mono text-xs text-[#6E6257] dark:text-[#A89B8E]">
          <span className="inline-flex items-center gap-1.5 rounded-xl bg-[#F4ECE1] px-2.5 py-1 dark:bg-[#2D2520]">
            <Clock className="h-3.5 w-3.5 text-[#C85A17] dark:text-[#E87A35]" />
            Prep: {recipe.prepTime || '10 mins'} • Cook: {recipe.cookTime || '15 mins'}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-xl bg-[#F4ECE1] px-2.5 py-1 font-semibold text-[#1E1915] dark:bg-[#2D2520] dark:text-[#F5EFE6]">
            <Users className="h-3.5 w-3.5 text-[#C85A17] dark:text-[#E87A35]" />
            Makes {scaledServings} serving{scaledServings === 1 ? '' : 's'}
          </span>
        </div>

        <div className="mt-5 border-t border-[#ECE4D8] pt-4 dark:border-[#322923]">
          <div className="mb-2.5 flex items-center justify-between">
            <span className="text-[11px] font-bold tracking-wider text-[#6E6257] uppercase dark:text-[#A89B8E]">
              Serving Multiplier
            </span>
            <span className="font-mono text-xs text-[#8A7D70] dark:text-[#8E8175]">
              Base: {baseServings}
            </span>
          </div>

          <div className="grid grid-cols-4 gap-2">
            {SCALE_OPTIONS.map((option) => {
              const active = scale === option;
              return (
                <button
                  key={option}
                  type="button"
                  onClick={() => setScale(option)}
                  className={`rounded-xl py-2.5 font-mono text-sm font-semibold transition-all active:scale-[0.97] ${
                    active
                      ? 'bg-[#C85A17] text-white shadow-sm dark:bg-[#E87A35] dark:text-[#181310]'
                      : 'border border-[#E6DDD0] bg-[#F7F1E8] text-[#4A4037] hover:border-[#C85A17]/40 hover:bg-[#EFE6D8] dark:border-[#3A3029] dark:bg-[#2B231E] dark:text-[#D5C9BC] dark:hover:bg-[#352B25]'
                  }`}
                >
                  {option}x
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <section className="rounded-3xl border border-[#E6DDD0] bg-[#FFFDF9] p-5 shadow-2xs sm:p-6 dark:border-[#322923] dark:bg-[#231D19]">
        <div className="flex items-baseline justify-between">
          <h2 className="font-serif text-lg font-bold text-[#1E1915] dark:text-[#F5EFE6]">
            Ingredients
          </h2>
          <span className="font-mono text-xs text-[#8A7D70] dark:text-[#9A8C7E]">
            {scaledIngredients.length} items
          </span>
        </div>
        <p className="mt-0.5 text-xs text-[#7D7064] dark:text-[#9A8C7E]">
          Tap an item to cross it off as you prep.
        </p>

        <ul className="mt-3 divide-y divide-[#EFE8DC] dark:divide-[#2F2621]">
          {scaledIngredients.map((ing) => {
            const isChecked = Boolean(checkedIngredients[ing.id]);
            const qtyAndUnit = [ing.formattedQuantity, ing.unit]
              .filter(Boolean)
              .join(' ');

            return (
              <li key={ing.id}>
                <button
                  type="button"
                  onClick={() => toggleIngredient(ing.id)}
                  className="flex w-full items-center gap-3.5 py-3 text-left transition"
                >
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition ${
                      isChecked
                        ? 'border-[#3D7A57] bg-[#3D7A57] text-white dark:border-[#58A377] dark:bg-[#58A377] dark:text-[#14110E]'
                        : 'border-[#CFC3B2] bg-[#FAF6F0] dark:border-[#4A3E36] dark:bg-[#1B1613]'
                    }`}
                  >
                    {isChecked && <Check className="h-3.5 w-3.5 stroke-[2.75]" />}
                  </span>

                  <span
                    className={`flex-1 text-sm leading-snug ${
                      isChecked
                        ? 'text-[#A39688] line-through dark:text-[#6B5F55]'
                        : 'text-[#2D2620] dark:text-[#EAE1D5]'
                    }`}
                  >
                    {qtyAndUnit && (
                      <strong className="mr-2 rounded-md bg-[#F4ECE1] px-1.5 py-0.5 font-mono text-xs font-semibold text-[#A8470F] dark:bg-[#2E2520] dark:text-[#F29252]">
                        {qtyAndUnit}
                      </strong>
                    )}
                    {ing.name}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="rounded-3xl border border-[#E6DDD0] bg-[#FFFDF9] p-5 shadow-2xs sm:p-6 dark:border-[#322923] dark:bg-[#231D19]">
        <div className="flex items-baseline justify-between">
          <h2 className="font-serif text-lg font-bold text-[#1E1915] dark:text-[#F5EFE6]">
            Method
          </h2>
          <span className="font-mono text-xs text-[#8A7D70] dark:text-[#9A8C7E]">
            {recipe.steps?.length || 0} steps
          </span>
        </div>
        <p className="mt-0.5 text-xs text-[#7D7064] dark:text-[#9A8C7E]">
          Tap a step to mark it complete.
        </p>

        <ol className="mt-3.5 space-y-2.5">
          {(recipe.steps || []).map((step, index) => {
            const isChecked = Boolean(checkedSteps[index]);
            return (
              <li key={index}>
                <button
                  type="button"
                  onClick={() => toggleStep(index)}
                  className={`flex w-full items-start gap-3.5 rounded-2xl border p-3.5 text-left transition ${
                    isChecked
                      ? 'border-[#ECE4D8] bg-[#F7F1E8]/60 text-[#A39688] dark:border-[#2B231E] dark:bg-[#1C1714] dark:text-[#6B5F55]'
                      : 'border-[#E6DDD0] bg-[#FAF6F0]/60 text-[#26201B] hover:border-[#C85A17]/40 dark:border-[#322923] dark:bg-[#1D1814] dark:text-[#EAE1D5] dark:hover:border-[#E87A35]/40'
                  }`}
                >
                  <span
                    className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full font-mono text-xs font-bold ${
                      isChecked
                        ? 'bg-[#3D7A57]/15 text-[#3D7A57] dark:bg-[#58A377]/20 dark:text-[#6EC290]'
                        : 'bg-[#C85A17] text-white dark:bg-[#E87A35] dark:text-[#181310]'
                    }`}
                  >
                    {isChecked ? <Check className="h-3.5 w-3.5" /> : index + 1}
                  </span>
                  <span
                    className={`text-sm leading-relaxed ${
                      isChecked ? 'line-through' : ''
                    }`}
                  >
                    {step}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </section>

      <div className="fixed right-0 bottom-0 left-0 z-20 border-t border-[#E6DDD0] bg-[#FAF6F0]/90 p-3.5 backdrop-blur-md dark:border-[#322923] dark:bg-[#181310]/90">
        <div className="mx-auto max-w-2xl">
          <button
            type="button"
            onClick={() => onOpenCookMode(recipe, scale)}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#C85A17] px-4 py-3.5 text-sm font-bold text-white shadow-[0_8px_20px_-6px_rgba(200,90,23,0.55)] transition hover:bg-[#B24E12] active:scale-[0.99] dark:bg-[#E87A35] dark:text-[#181310] dark:hover:bg-[#F28B49]"
          >
            <Flame className="h-4 w-4" />
            Start Kitchen Cook Mode ({scale}x)
          </button>
        </div>
      </div>
    </div>
  );
}