import { useRef, useState } from 'react';
import { Download, Upload, CheckCircle2, AlertCircle } from 'lucide-react';
import { exportRecipesToJson, importRecipesFromJsonFile } from '../utils/storage';

export default function BackupControls({ recipes, onImportRecipes }) {
  const fileInputRef = useRef(null);
  const [feedback, setFeedback] = useState(null);

  const handleExport = () => {
    exportRecipesToJson(recipes);
    setFeedback({
      type: 'success',
      message: `Exported ${recipes.length} recipe${recipes.length === 1 ? '' : 's'} to JSON.`,
    });
  };

  const handleFileChange = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const imported = await importRecipesFromJsonFile(file);
      onImportRecipes(imported);
      setFeedback({
        type: 'success',
        message: `Imported ${imported.length} recipe${imported.length === 1 ? '' : 's'}.`,
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err.message || 'Could not read that JSON backup file.',
      });
    } finally {
      event.target.value = '';
    }
  };

  return (
    <div className="rounded-2xl border border-[#E6DDD0] bg-[#FFFDF9] p-4 shadow-2xs dark:border-[#322923] dark:bg-[#231D19]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold tracking-wider text-[#5E5247] uppercase dark:text-[#C5B8AA]">
            Local Backup
          </p>
          <p className="mt-0.5 text-xs text-[#8A7D70] dark:text-[#9A8C7E]">
            Stored on device • Export JSON anytime
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E6DDD0] bg-[#F7F1E8] px-3.5 py-2 text-xs font-semibold text-[#3C332C] transition hover:border-[#C85A17]/50 hover:bg-[#EFE6D8] active:scale-[0.98] dark:border-[#3A3029] dark:bg-[#2B231E] dark:text-[#E7DDD0] dark:hover:bg-[#352B25]"
          >
            <Download className="h-3.5 w-3.5 text-[#C85A17] dark:text-[#E87A35]" />
            Export
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E6DDD0] bg-[#F7F1E8] px-3.5 py-2 text-xs font-semibold text-[#3C332C] transition hover:border-[#C85A17]/50 hover:bg-[#EFE6D8] active:scale-[0.98] dark:border-[#3A3029] dark:bg-[#2B231E] dark:text-[#E7DDD0] dark:hover:bg-[#352B25]"
          >
            <Upload className="h-3.5 w-3.5 text-[#C85A17] dark:text-[#E87A35]" />
            Import
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleFileChange}
            className="hidden"
          />
        </div>
      </div>

      {feedback && (
        <div
          className={`mt-3 flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium ${
            feedback.type === 'success'
              ? 'bg-[#3D7A57]/12 text-[#2E6244] dark:bg-[#58A377]/15 dark:text-[#7CD09E]'
              : 'bg-rose-500/12 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
          ) : (
            <AlertCircle className="h-3.5 w-3.5 shrink-0" />
          )}
          <span>{feedback.message}</span>
        </div>
      )}
    </div>
  );
}