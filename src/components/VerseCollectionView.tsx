import {useMemo, useState} from 'react';
import {Download, RotateCcw} from 'lucide-react';
import {
  BibleVerse,
  RVR1960_VERSES,
  VERSE_CATEGORIES,
  VerseCategory,
} from '../data/versesRvr1960';

interface VerseCollectionViewProps {
  shownIds: number[];
  currentVerseId: number;
  cycleCount: number;
  onSelectVersePreview?: (verse: BibleVerse) => void;
  onResetHistory: () => void;
}

export function VerseCollectionView({
  shownIds,
  currentVerseId,
  cycleCount,
  onResetHistory,
}: VerseCollectionViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<'Todos' | VerseCategory>('Todos');

  const shownSet = useMemo(() => new Set(shownIds), [shownIds]);

  const filteredVerses = useMemo(() => {
    if (selectedCategory === 'Todos') return RVR1960_VERSES;
    return RVR1960_VERSES.filter((v) => v.category === selectedCategory);
  }, [selectedCategory]);

  const handleDownloadJson = () => {
    const blob = new Blob([JSON.stringify(RVR1960_VERSES, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'verses_rvr1960.json';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <section className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-display font-semibold text-[#141413] dark:text-[#F2F2EE]">
            Colección Reina-Valera 1960 e historial anti-repetición
          </h2>
          <p className="text-sm text-[#6B6A65] dark:text-[#9CA3AF] mt-1 max-w-2xl">
            Base local categorizada en 5 temas. Ningún versículo vuelve a seleccionarse hasta completar el 100% del ciclo actual (Ciclo {cycleCount}).
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleDownloadJson}
            className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded-lg border border-[#E2E1DC] dark:border-[#272A30] bg-white dark:bg-[#16181D] text-xs font-medium text-[#141413] dark:text-[#F2F2EE] hover:bg-[#F1F0EC] dark:hover:bg-[#1F222A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            Descargar JSON (60)
          </button>

          <button
            type="button"
            onClick={onResetHistory}
            className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded-lg border border-[#E2E1DC] dark:border-[#272A30] bg-white dark:bg-[#16181D] text-xs font-medium text-[#141413] dark:text-[#F2F2EE] hover:bg-[#F1F0EC] dark:hover:bg-[#1F222A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            Reiniciar historial
          </button>
        </div>
      </div>

      {/* Barra de filtros por categoría */}
      <div className="flex flex-wrap items-center gap-1 p-1 bg-[#ECEBE6] dark:bg-[#16181D] rounded-xl w-fit border border-[#E2E1DC] dark:border-[#272A30]">
        {(['Todos', ...VERSE_CATEGORIES] as const).map((cat) => {
          const active = selectedCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-2 min-h-[38px] text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'bg-white dark:bg-[#232730] text-[#141413] dark:text-[#F2F2EE] shadow-xs'
                  : 'text-[#6B6A65] dark:text-[#9CA3AF] hover:text-[#141413] dark:hover:text-[#F2F2EE]'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Lista editorial sin cápsulas ni píldoras */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredVerses.map((item) => {
          const isSeen = shownSet.has(item.id);
          const isCurrent = item.id === currentVerseId;
          return (
            <article
              key={item.id}
              className={`rounded-2xl p-5 border transition-colors ${
                isCurrent
                  ? 'bg-white dark:bg-[#191C22] border-[#1E3A5F] dark:border-[#9BB7D4]'
                  : 'bg-white dark:bg-[#16181D] border-[#E2E1DC] dark:border-[#272A30]'
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-xs text-[#6B6A65] dark:text-[#9CA3AF] mb-2.5">
                <div className="flex items-center gap-1.5">
                  <span className="font-mono-code">#{String(item.id).padStart(2, '0')}</span>
                  <span aria-hidden="true">·</span>
                  <span>{item.category}</span>
                </div>
                <span
                  className={
                    isCurrent
                      ? 'font-semibold text-[#1E3A5F] dark:text-[#9BB7D4]'
                      : isSeen
                      ? 'text-[#6B6A65] dark:text-[#9CA3AF]'
                      : 'text-[#141413] dark:text-[#F2F2EE] font-medium'
                  }
                >
                  {isCurrent ? 'Hora actual' : isSeen ? 'Leído' : 'Pendiente'}
                </span>
              </div>

              <p className="font-display text-[15px] leading-relaxed text-[#141413] dark:text-[#F2F2EE]">
                “{item.text}”
              </p>

              <div className="mt-3 pt-3 border-t border-[#F0EFEA] dark:border-[#22252C] flex items-center justify-between text-xs">
                <span className="font-semibold text-[#1E3A5F] dark:text-[#9BB7D4]">
                  {item.reference}
                </span>
                <span className="font-mono-code text-[#6B6A65] dark:text-[#9CA3AF]">
                  {item.translation}
                </span>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
