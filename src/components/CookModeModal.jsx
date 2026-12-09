import { useEffect, useRef, useState } from 'react';
import { X, Sun, Moon, Check, Flame } from 'lucide-react';
import { scaleIngredients } from '../utils/scaler';

export default function CookModeModal({ recipe, scale = 1, onClose }) {
  const [keepAwake, setKeepAwake] = useState(true);
  const [wakeLockActive, setWakeLockActive] = useState(false);
  const [wakeLockSupported, setWakeLockSupported] = useState(true);
  const [checkedIngredients, setCheckedIngredients] = useState({});
  const [checkedSteps, setCheckedSteps] = useState({});
  const wakeLockRef = useRef(null);

  useEffect(() => {
    setCheckedIngredients({});
    setCheckedSteps({});
  }, [recipe?.id]);

  useEffect(() => {
    if (!recipe) return undefined;

    let cancelled = false;

    const releaseWakeLock = async () => {
      if (wakeLockRef.current) {
        try {
          await wakeLockRef.current.release();
        } catch {
          // Ignore release errors if already released by OS
        }
        wakeLockRef.current = null;
      }
      if (!cancelled) {
        setWakeLockActive(false);
      }
    };

    const requestWakeLock = async () => {
      if (!('wakeLock' in navigator)) {
        if (!cancelled) {
          setWakeLockSupported(false);
          setWakeLockActive(false);
        }
        return;
      }

      if (!keepAwake) {
        await releaseWakeLock();
        return;
      }

      try {
        const sentinel = await navigator.wakeLock.request('screen');
        if (cancelled) {
          await sentinel.release();
          return;
        }
        wakeLockRef.current = sentinel;
        setWakeLockActive(true);
        sentinel.addEventListener('release', () => {
          if (!cancelled) {
            setWakeLockActive(false);
          }
        });
      } catch {
        if (!cancelled) {
          setWakeLockActive(false);
        }
      }
    };

    requestWakeLock();

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible' && keepAwake) {
        requestWakeLock();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      releaseWakeLock();
    };
  }, [recipe, keepAwake]);

  if (!recipe) return null;

  const scaledIngredients = scaleIngredients(recipe.ingredients || [], scale);

  const toggleIngredient = (id) => {
    setCheckedIngredients((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleStep = (index) => {
    setCheckedSteps((prev) => ({ ...prev, [index]: !prev[index] }));
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-stone-950 text-stone-100">
      <header className="flex items-center justify-between gap-3 border-b border-stone-800 bg-stone-900/95 px-4 py-3.5 sm:px-6">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-amber-400 uppercase">
            <Flame className="h-3.5 w-3.5" />
            Cook Mode • {scale}x
          </div>
          <h1 className="truncate text-lg font-bold text-white sm:text-xl">
            {recipe.title}
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setKeepAwake((prev) => !prev)}
            title={
              wakeLockSupported
                ? 'Toggle screen wake lock while cooking'
                : 'Screen Wake Lock not supported in this browser'
            }
            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition ${
              keepAwake && wakeLockActive
                ? 'bg-amber-500 text-stone-950'
                : 'border border-stone-700 bg-stone-800 text-stone-300 hover:bg-stone-700'
            }`}
          >
            {keepAwake && wakeLockActive ? (
              <>
                <Sun className="h-4 w-4" />
                <span>Screen Awake</span>
              </>
            ) : (
              <>
                <Moon className="h-4 w-4" />
                <span>{keepAwake ? 'Wake Pending' : 'Screen Sleep OK'}</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="Exit Cook Mode"
            className="inline-flex items-center gap-1 rounded-xl border border-stone-700 bg-stone-800 px-3 py-2 text-xs font-semibold text-stone-200 transition hover:bg-stone-700"
          >
            <X className="h-4 w-4" />
            <span>Exit</span>
          </button>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto px-4 py-5 sm:px-6">
        <div className="mx-auto max-w-3xl space-y-8 pb-12">
          <section>
            <h2 className="mb-3 text-sm font-bold tracking-wider text-amber-400 uppercase">
              Ingredients ({scaledIngredients.length})
            </h2>
            <div className="grid gap-2 sm:grid-cols-2">
              {scaledIngredients.map((ing) => {
                const done = Boolean(checkedIngredients[ing.id]);
                const qtyLabel = [ing.formattedQuantity, ing.unit]
                  .filter(Boolean)
                  .join(' ');

                return (
                  <button
                    key={ing.id}
                    type="button"
                    onClick={() => toggleIngredient(ing.id)}
                    className={`flex items-center gap-3.5 rounded-2xl border p-3.5 text-left transition active:scale-[0.99] ${
                      done
                        ? 'border-stone-800 bg-stone-900/40 text-stone-500'
                        : 'border-stone-800 bg-stone-900 text-stone-100 hover:border-stone-700'
                    }`}
                  >
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border ${
                        done
                          ? 'border-emerald-500 bg-emerald-500 text-stone-950'
                          : 'border-stone-600 bg-stone-950'
                      }`}
                    >
                      {done && <Check className="h-4 w-4 stroke-3" />}
                    </span>

                    <span
                      className={`text-base leading-snug ${
                        done ? 'line-through' : ''
                      }`}
                    >
                      {qtyLabel && (
                        <strong className="mr-1.5 font-bold text-amber-300">
                          {qtyLabel}
                        </strong>
                      )}
                      {ing.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          <section>
            <h2 className="mb-3 text-sm font-bold tracking-wider text-amber-400 uppercase">
              Steps ({recipe.steps?.length || 0})
            </h2>
            <div className="space-y-3">
              {(recipe.steps || []).map((step, index) => {
                const done = Boolean(checkedSteps[index]);
                return (
                  <button
                    key={index}
                    type="button"
                    onClick={() => toggleStep(index)}
                    className={`flex w-full items-start gap-4 rounded-2xl border p-4 text-left transition active:scale-[0.99] sm:p-5 ${
                      done
                        ? 'border-stone-800/70 bg-stone-900/30 text-stone-500'
                        : 'border-stone-800 bg-stone-900 text-stone-50 hover:border-stone-700'
                    }`}
                  >
                    <span
                      className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                        done
                          ? 'bg-emerald-500/20 text-emerald-400'
                          : 'bg-amber-500 text-stone-950'
                      }`}
                    >
                      {done ? <Check className="h-4 w-4 stroke-3" /> : index + 1}
                    </span>
                    <p
                      className={`text-lg leading-relaxed sm:text-xl ${
                        done ? 'line-through' : ''
                      }`}
                    >
                      {step}
                    </p>
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}