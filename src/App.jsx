import { useEffect, useMemo, useState } from 'react';
import {
  Search,
  Plus,
  X,
  RotateCcw,
  Sun,
  Moon,
  ChefHat,
  Heart,
  UtensilsCrossed,
} from 'lucide-react';
import { loadRecipes, saveRecipes } from './utils/storage';
import { STARTER_RECIPES } from './data/starterRecipes';
import MiseLogo from './components/MiseLogo';
import RecipeCard from './components/RecipeCard';
import RecipeDetail from './components/RecipeDetail';
import SmartPasteModal from './components/SmartPasteModal';
import CookModeModal from './components/CookModeModal';
import KitchenChatModal from './components/KitchenChatModal';
import BackupControls from './components/BackupControls';

const THEME_STORAGE_KEY = 'mise_theme_v1';

export default function App() {
  const [recipes, setRecipes] = useState(() => loadRecipes());
  const [selectedRecipeId, setSelectedRecipeId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTag, setActiveTag] = useState('all');
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [isPasteOpen, setIsPasteOpen] = useState(false);
  const [isChefOpen, setIsChefOpen] = useState(false);
  const [chefContext, setChefContext] = useState({ recipe: null, scale: 1 });
  const [cookSession, setCookSession] = useState(null);
  const [isDark, setIsDark] = useState(() => {
    try {
      return window.localStorage.getItem(THEME_STORAGE_KEY) === 'dark';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    saveRecipes(recipes);
  }, [recipes]);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }

    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, isDark ? 'dark' : 'light');
    } catch {
      // Ignore storage errors
    }

    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', isDark ? '#181310' : '#FAF6F0');
    }
  }, [isDark]);

  const allTags = useMemo(() => {
    const tagSet = new Set();
    recipes.forEach((recipe) => {
      (recipe.tags || []).forEach((tag) => {
        if (tag) tagSet.add(tag.toLowerCase());
      });
    });
    return ['all', ...Array.from(tagSet).sort()];
  }, [recipes]);

  const filteredRecipes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return recipes.filter((recipe) => {
      if (favoritesOnly && !recipe.favorite) return false;

      const matchesTag =
        activeTag === 'all' ||
        (recipe.tags || []).some((t) => t.toLowerCase() === activeTag);

      if (!matchesTag) return false;
      if (!q) return true;

      const inTitle = recipe.title?.toLowerCase().includes(q);
      const inTags = (recipe.tags || []).some((t) =>
        t.toLowerCase().includes(q)
      );
      const inIngredients = (recipe.ingredients || []).some((ing) =>
        ing.name?.toLowerCase().includes(q)
      );

      return inTitle || inTags || inIngredients;
    });
  }, [recipes, searchQuery, activeTag, favoritesOnly]);

  const selectedRecipe = useMemo(
    () => recipes.find((r) => r.id === selectedRecipeId) || null,
    [recipes, selectedRecipeId]
  );

  const handleAddRecipe = (newRecipe) => {
    setRecipes((prev) => [{ ...newRecipe, favorite: false }, ...prev]);
    setSelectedRecipeId(newRecipe.id);
  };

  const handleToggleFavorite = (recipeId) => {
    setRecipes((prev) =>
      prev.map((r) =>
        r.id === recipeId ? { ...r, favorite: !r.favorite } : r
      )
    );
  };

  const handleDeleteRecipe = (recipeId) => {
    setRecipes((prev) => prev.filter((r) => r.id !== recipeId));
    if (selectedRecipeId === recipeId) {
      setSelectedRecipeId(null);
    }
  };

  const handleImportRecipes = (importedList) => {
    setRecipes((prev) => {
      const existingIds = new Set(prev.map((r) => r.id));
      const dedupedIncoming = importedList.map((item, idx) =>
        existingIds.has(item.id)
          ? { ...item, id: `${item.id}-imp-${Date.now()}-${idx}` }
          : item
      );
      return [...dedupedIncoming, ...prev];
    });
  };

  const handleRestoreStarters = () => {
    setRecipes(STARTER_RECIPES);
    setSelectedRecipeId(null);
    setActiveTag('all');
    setFavoritesOnly(false);
    setSearchQuery('');
  };

  const openChefWithContext = (recipe = selectedRecipe, scale = 1) => {
    setChefContext({ recipe: recipe || null, scale });
    setIsChefOpen(true);
  };

  return (
    <div className="min-h-screen bg-[#FAF6F0] text-[#1E1915] transition-colors duration-200 dark:bg-[#181310] dark:text-[#F5EFE6]">
      <header className="sticky top-0 z-30 border-b border-[#E6DDD0] bg-[#FAF6F0]/90 backdrop-blur-md dark:border-[#2E2620] dark:bg-[#181310]/90">
        <div className="mx-auto flex max-w-2xl items-center justify-between gap-2 px-4 py-3">
          <button
            type="button"
            onClick={() => {
              setSelectedRecipeId(null);
              setFavoritesOnly(false);
            }}
            className="text-left"
          >
            <MiseLogo className="h-10 w-10" showText />
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => openChefWithContext(selectedRecipe, 1)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#3D7A57]/30 bg-[#3D7A57]/12 px-3 py-2 text-xs font-bold text-[#285A3D] transition hover:bg-[#3D7A57]/20 dark:border-[#58A377]/35 dark:bg-[#58A377]/15 dark:text-[#7CD09E]"
            >
              <ChefHat className="h-4 w-4" />
              <span>Chef AI</span>
            </button>

            <button
              type="button"
              onClick={() => setIsDark((prev) => !prev)}
              aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
              title={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#E6DDD0] bg-[#FFFDF9] text-[#5E5247] transition hover:border-[#C85A17]/50 hover:text-[#C85A17] dark:border-[#322923] dark:bg-[#231D19] dark:text-[#C5B8AA] dark:hover:text-[#E87A35]"
            >
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-4 py-5 pb-28">
        {selectedRecipe ? (
          <RecipeDetail
            recipe={selectedRecipe}
            onBack={() => setSelectedRecipeId(null)}
            onOpenCookMode={(recipe, scale) =>
              setCookSession({ recipe, scale })
            }
            onAskChef={(recipe, scale) => openChefWithContext(recipe, scale)}
          />
        ) : (
          <div className="space-y-4">
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#9C8E80] dark:text-[#7E7165]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search title, tag, or ingredient on hand..."
                className="w-full rounded-2xl border border-[#E6DDD0] bg-[#FFFDF9] py-3 pr-10 pl-10 text-sm text-[#1E1915] shadow-2xs placeholder:text-[#9C8E80] focus:border-[#C85A17] focus:outline-hidden dark:border-[#322923] dark:bg-[#231D19] dark:text-[#F5EFE6] dark:placeholder:text-[#75685D] dark:focus:border-[#E87A35]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute top-1/2 right-3 -translate-y-1/2 rounded-lg p-1 text-[#8A7D70] hover:bg-[#F4ECE1] hover:text-[#1E1915] dark:hover:bg-[#2E2621] dark:hover:text-[#F5EFE6]"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-1">
              <button
                type="button"
                onClick={() => setFavoritesOnly((prev) => !prev)}
                className={`inline-flex shrink-0 items-center gap-1 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  favoritesOnly
                    ? 'bg-rose-500 text-white shadow-2xs'
                    : 'border border-[#E6DDD0] bg-[#FFFDF9] text-[#5E5247] hover:border-rose-400/50 dark:border-[#322923] dark:bg-[#231D19] dark:text-[#C5B8AA]'
                }`}
              >
                <Heart
                  className={`h-3.5 w-3.5 ${favoritesOnly ? 'fill-white' : ''}`}
                />
                Favorites
              </button>

              {allTags.map((tag) => {
                const isSelected = !favoritesOnly && activeTag === tag;
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => {
                      setFavoritesOnly(false);
                      setActiveTag(tag);
                    }}
                    className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                      isSelected
                        ? 'bg-[#C85A17] text-white shadow-2xs dark:bg-[#E87A35] dark:text-[#181310]'
                        : 'border border-[#E6DDD0] bg-[#FFFDF9] text-[#5E5247] hover:border-[#C85A17]/40 hover:bg-[#F7F1E8] dark:border-[#322923] dark:bg-[#231D19] dark:text-[#C5B8AA] dark:hover:bg-[#2C241F]'
                    }`}
                  >
                    {tag === 'all' ? `All (${recipes.length})` : `#${tag}`}
                  </button>
                );
              })}
            </div>

            {filteredRecipes.length > 0 ? (
              <div className="grid gap-3.5">
                {filteredRecipes.map((recipe, idx) => (
                  <RecipeCard
                    key={recipe.id}
                    recipe={recipe}
                    index={idx}
                    onSelect={(id) => setSelectedRecipeId(id)}
                    onDelete={handleDeleteRecipe}
                    onToggleFavorite={handleToggleFavorite}
                  />
                ))}
              </div>
            ) : (
              <div className="rounded-3xl border border-dashed border-[#D8CCB9] bg-[#FFFDF9] p-8 text-center dark:border-[#3A3029] dark:bg-[#231D19]">
                <p className="font-serif text-base font-bold text-[#1E1915] dark:text-[#F5EFE6]">
                  No matching recipes found
                </p>
                <p className="mt-1 text-xs text-[#7D7064] dark:text-[#9A8C7E]">
                  Try clearing your filters, paste a new recipe, or restore the starter recipes.
                </p>
                <div className="mt-4 flex flex-wrap justify-center gap-2">
                  {(searchQuery || activeTag !== 'all' || favoritesOnly) && (
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery('');
                        setActiveTag('all');
                        setFavoritesOnly(false);
                      }}
                      className="rounded-xl border border-[#DFD4C5] bg-[#F7F1E8] px-3.5 py-2 text-xs font-semibold text-[#3C332C] hover:bg-[#EFE6D8] dark:border-[#3A3029] dark:bg-[#2B231E] dark:text-[#E7DDD0]"
                    >
                      Clear filters
                    </button>
                  )}
                  {recipes.length === 0 && (
                    <button
                      type="button"
                      onClick={handleRestoreStarters}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#C85A17] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#B24E12] dark:bg-[#E87A35] dark:text-[#181310]"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Restore Starter Recipes
                    </button>
                  )}
                </div>
              </div>
            )}

            <BackupControls
              recipes={recipes}
              onImportRecipes={handleImportRecipes}
            />
          </div>
        )}
      </main>

      {!selectedRecipe && (
        <nav
          aria-label="Quick actions dock"
          className="fixed right-0 bottom-4 left-0 z-30 flex justify-center px-4 pointer-events-none"
        >
          <div className="pointer-events-auto flex items-center gap-2 rounded-full border border-[#E6DDD0] bg-[#FFFDF9]/92 px-3 py-2 shadow-[0_12px_30px_-8px_rgba(30,25,21,0.22)] backdrop-blur-md dark:border-[#3A3029] dark:bg-[#231D19]/92 dark:shadow-[0_12px_30px_-8px_rgba(0,0,0,0.65)]">
            <button
              type="button"
              onClick={() => {
                setFavoritesOnly(false);
                setActiveTag('all');
              }}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold transition ${
                !favoritesOnly && activeTag === 'all'
                  ? 'bg-[#26201B] text-[#FAF6F0] dark:bg-[#3A3029] dark:text-[#F5EFE6]'
                  : 'text-[#6E6257] hover:bg-[#F4ECE1] dark:text-[#A89B8E] dark:hover:bg-[#2C241F]'
              }`}
            >
              <UtensilsCrossed className="h-3.5 w-3.5" />
              Recipes
            </button>

            <button
              type="button"
              onClick={() => setIsPasteOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#C85A17] px-4 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-[#B24E12] active:scale-[0.98] dark:bg-[#E87A35] dark:text-[#181310] dark:hover:bg-[#F28B49]"
            >
              <Plus className="h-4 w-4 stroke-[2.5]" />
              Smart Paste
            </button>

            <button
              type="button"
              onClick={() => openChefWithContext(null, 1)}
              className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold text-[#285A3D] transition hover:bg-[#3D7A57]/12 dark:text-[#7CD09E] dark:hover:bg-[#58A377]/15"
            >
              <ChefHat className="h-4 w-4" />
              Sous Chef
            </button>
          </div>
        </nav>
      )}

      <SmartPasteModal
        isOpen={isPasteOpen}
        onClose={() => setIsPasteOpen(false)}
        onSaveRecipe={handleAddRecipe}
      />

      <KitchenChatModal
        isOpen={isChefOpen}
        onClose={() => setIsChefOpen(false)}
        activeRecipe={chefContext.recipe}
        scale={chefContext.scale}
      />

      <CookModeModal
        recipe={cookSession?.recipe || null}
        scale={cookSession?.scale || 1}
        onClose={() => setCookSession(null)}
      />
    </div>
  );
}