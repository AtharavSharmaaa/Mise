import { Clock, Users, ChefHat, Trash2, Heart } from 'lucide-react';

const CARD_PALETTES = [
  {
    wrapper:
      'bg-[#E6F4D7] border-[#CFE5B8] dark:bg-[#1E291A] dark:border-[#31422B]',
    pill: 'bg-white/75 text-[#2D471E] dark:bg-black/30 dark:text-[#B9DCA0]',
    ring: 'bg-[#D3EBB8]/60 dark:bg-[#2B3B25]/60',
  },
  {
    wrapper:
      'bg-[#FDF0C9] border-[#F0DC9E] dark:bg-[#2B2416] dark:border-[#453922]',
    pill: 'bg-white/75 text-[#59420E] dark:bg-black/30 dark:text-[#F0D38C]',
    ring: 'bg-[#F8E2A3]/60 dark:bg-[#3B311D]/60',
  },
  {
    wrapper:
      'bg-[#EAE4FA] border-[#D4C9F2] dark:bg-[#221E2E] dark:border-[#362F4A]',
    pill: 'bg-white/75 text-[#372963] dark:bg-black/30 dark:text-[#C7B9F5]',
    ring: 'bg-[#D9CFF7]/60 dark:bg-[#302A42]/60',
  },
  {
    wrapper:
      'bg-[#FCE4D6] border-[#F0CCB7] dark:bg-[#2C1E18] dark:border-[#473026]',
    pill: 'bg-white/75 text-[#612E14] dark:bg-black/30 dark:text-[#F2B99B]',
    ring: 'bg-[#F7D1BC]/60 dark:bg-[#3D2920]/60',
  },
];

export default function RecipeCard({
  recipe,
  index = 0,
  onSelect,
  onDelete,
  onToggleFavorite,
}) {
  const palette = CARD_PALETTES[index % CARD_PALETTES.length];

  const handleDeleteClick = (event) => {
    event.stopPropagation();
    onDelete(recipe.id);
  };

  const handleFavoriteClick = (event) => {
    event.stopPropagation();
    onToggleFavorite?.(recipe.id);
  };

  return (
    <article
      onClick={() => onSelect(recipe.id)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(recipe.id);
        }
      }}
      className={`group relative cursor-pointer overflow-hidden rounded-3xl border p-4 shadow-[0_6px_18px_-8px_rgba(30,25,21,0.12)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_26px_-10px_rgba(30,25,21,0.18)] active:scale-[0.99] sm:p-5 ${palette.wrapper}`}
    >
      <div
        className={`pointer-events-none absolute -right-8 -bottom-10 h-36 w-36 rounded-full transition-transform duration-300 group-hover:scale-110 ${palette.ring}`}
      />
      <div
        className={`pointer-events-none absolute right-6 -bottom-14 h-24 w-24 rounded-full opacity-70 ${palette.ring}`}
      />

      <div className="relative z-10 flex items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleFavoriteClick}
            aria-label={
              recipe.favorite ? 'Remove from favorites' : 'Add to favorites'
            }
            className="flex h-8 w-8 items-center justify-center rounded-full bg-white/80 text-[#1E1915] shadow-2xs transition hover:scale-105 active:scale-95 dark:bg-black/35 dark:text-[#F5EFE6]"
          >
            <Heart
              className={`h-4 w-4 transition ${
                recipe.favorite
                  ? 'fill-rose-500 text-rose-500'
                  : 'text-[#4A4037] dark:text-[#C5B8AA]'
              }`}
            />
          </button>

          {Array.isArray(recipe.tags) && recipe.tags.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {recipe.tags.slice(0, 3).map((tag) => (
                <span
                  key={tag}
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${palette.pill}`}
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={handleDeleteClick}
          aria-label={`Delete ${recipe.title}`}
          className="flex h-8 w-8 items-center justify-center rounded-full bg-white/65 text-[#5E5247] transition hover:bg-rose-500 hover:text-white dark:bg-black/25 dark:text-[#C5B8AA] dark:hover:bg-rose-500 dark:hover:text-white"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="relative z-10 mt-3.5">
        <h2 className="font-serif text-xl leading-snug font-bold tracking-tight text-[#1E1915] dark:text-[#F5EFE6]">
          {recipe.title}
        </h2>

        <div className="mt-3 flex flex-wrap items-center gap-2 font-mono text-[11px] font-medium">
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 ${palette.pill}`}
          >
            <Clock className="h-3 w-3" />
            {recipe.prepTime || '10m'} + {recipe.cookTime || '15m'}
          </span>
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 ${palette.pill}`}
          >
            <Users className="h-3 w-3" />
            {recipe.servings || 2} srv
          </span>
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 ${palette.pill}`}
          >
            <ChefHat className="h-3 w-3" />
            {recipe.ingredients?.length || 0} items
          </span>
        </div>
      </div>
    </article>
  );
}