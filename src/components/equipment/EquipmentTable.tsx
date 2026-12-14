import React, { useState, useEffect } from 'react';
import { Search, X } from 'lucide-react';
import { Equipment } from '../../types/game';
import equipmentData from '../../data/equipment.json';
import tagsData from '../../data/tags.json';
import { useRouter } from '../../router/RouterContext';
import { useTheme } from '../../theme/ThemeContext';
import { SpireButton, SpireCard, SpireInput, SpireModalShell, SpireTabs } from '@/components/ui';

interface TagGlossaryEntry {
  id: string;
  nameRu: string;
  nameEn: string;
  desc: string;
  type: 'Оружие' | 'Броня';
}

export const EquipmentTable: React.FC = () => {
  const { route, navigate } = useRouter();
  const { isGoingDark } = useTheme();
  const activeTab = (route.equipmentCategory as 'all' | 'weapon' | 'armor') || 'all';
  const [searchQuery, setSearchQuery] = useState('');
  const [tagSearch, setTagSearch] = useState('');
  const [selectedTag, setSelectedTag] = useState<TagGlossaryEntry | null>(null);

  useEffect(() => {
    if (!selectedTag) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedTag(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedTag]);

  const handleTabChange = (tab: 'all' | 'weapon' | 'armor') => {
    navigate(
      {
        tab: 'equipment',
        equipmentCategory: tab === 'all' ? undefined : tab,
      },
      { replace: true }
    );
  };

  const equipment: Equipment[] = equipmentData as Equipment[];

  const filteredEquipment = equipment.filter(item => {
    const matchesTab = activeTab === 'all' || item.category === activeTab;
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      item.nameRu.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q) ||
      item.tags.some(t => t.toLowerCase().includes(q));
    return matchesTab && matchesSearch;
  });

  const allTags: TagGlossaryEntry[] = [
    ...tagsData.weapons.map(t => ({ ...t, type: 'Оружие' as const })),
    ...tagsData.armor.map(t => ({ ...t, type: 'Броня' as const })),
  ];

  const filteredTags = allTags.filter(t => {
    const q = tagSearch.toLowerCase();
    return (
      t.nameRu.toLowerCase().includes(q) ||
      t.nameEn.toLowerCase().includes(q) ||
      t.desc.toLowerCase().includes(q)
    );
  });

  const resolveTagEntry = (rawTag: string, fallbackType: 'Оружие' | 'Броня'): TagGlossaryEntry => {
    const clean = rawTag.trim();
    const match = allTags.find(
      t =>
        t.nameRu.toLowerCase() === clean.toLowerCase() ||
        clean.toLowerCase().startsWith(t.nameRu.toLowerCase().split(' ')[0]) ||
        t.nameEn.toLowerCase() === clean.toLowerCase()
    );
    if (match) return match;
    return {
      id: `custom-${clean}`,
      nameRu: clean,
      nameEn: 'CUSTOM TAG',
      desc: 'Особое свойство снаряжения или способности.',
      type: fallbackType,
    };
  };

  const matchingItemsForSelectedTag = selectedTag
    ? equipment.filter(item =>
        item.tags.some(t => {
          const clean = t.trim().toLowerCase();
          return (
            clean === selectedTag.nameRu.toLowerCase() ||
            clean.startsWith(selectedTag.nameRu.toLowerCase().split(' ')[0]) ||
            clean === selectedTag.nameEn.toLowerCase()
          );
        })
      )
    : [];

  return (
    <div className="flex flex-col gap-6 md:gap-10">
      {/* First Block Header with Category Filter & Search (Frameless per spec) */}
      <section className="space-y-5 md:space-y-6 py-1 md:py-2">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div className="space-y-2 md:space-y-3 max-w-3xl">
            {isGoingDark && (
              <div className="flex flex-wrap items-center gap-2">
                <span className="spire-archive-stamp">РЕЕСТР СНАРЯЖЕНИЯ</span>
                <span className="font-mono text-[10px] md:text-[11px] font-bold uppercase tracking-[0.18em] text-[#7DD3FC]">
                  АРСЕНАЛ И КОНТРАБАНДА
                </span>
              </div>
            )}

            <h1
              className={`font-condensed text-[28px] sm:text-[34px] md:text-[44px] leading-none font-bold uppercase tracking-wide ${
                isGoingDark ? 'text-[#7DD3FC]' : 'text-spire-gold'
              }`}
            >
              Снаряжение, Оружие и Теги
            </h1>

            <p className="font-body text-[14px] md:text-[15px] leading-relaxed text-bone-parchment">
              В Шпиле всё оружие наносит стресс (1, d3, d6 или d8), а броня дает дополнительные ячейки сопротивления по Крови. Каждое свойство оружия или брони наделяет его механическим преимуществом или опасным ограничением. Нажмите на любой тег, чтобы увидеть его точное действие.
            </p>
          </div>

          <div
            className={`shrink-0 self-start px-3.5 py-2 font-mono text-[11px] md:text-[12px] font-bold uppercase tracking-wider lining-nums border-2 ${
              isGoingDark
                ? 'bg-[#03050b] border-black shadow-[3px_3px_0px_#000000] text-[#7dd3fc]'
                : 'chamfer-tag bg-ink-void border-stone-slate text-spire-gold'
            }`}
          >
            Позиций: <span className="text-pure-white">{filteredEquipment.length}</span> / {equipment.length}
          </div>
        </div>

        {/* Category Tabs & Search Input */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <SpireTabs<'all' | 'weapon' | 'armor'>
            aria-label="Категория снаряжения"
            value={activeTab}
            onValueChange={handleTabChange}
            size="sm"
            options={[
              { value: 'all', label: 'Всё' },
              { value: 'weapon', label: 'Оружие' },
              { value: 'armor', label: 'Броня' },
            ]}
          />

          <div className="flex-1 min-w-0">
            <SpireInput
              size="md"
              start={<Search size={16} />}
              placeholder="Поиск по названию предмета или тегу (например: Жестокое, Скрытое)..."
              value={searchQuery}
              onValueChange={setSearchQuery}
              clearLabel="Очистить поиск"
            />
          </div>
        </div>
      </section>

      {/* Equipment Cards Grid */}
      {filteredEquipment.length === 0 ? (
        <SpireCard interactive={false} className="text-center py-12 font-mono text-sm text-ash-muted">
          По вашему запросу снаряжения не найдено.
        </SpireCard>
      ) : (
        <div className="flex flex-col gap-4 md:grid md:grid-cols-2 lg:grid-cols-3 md:gap-6">
          {filteredEquipment.map(item => (
            <SpireCard key={item.id} className="p-4 md:p-5 flex flex-col justify-between gap-4">
              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <h2
                    className={`font-condensed text-[21px] md:text-[24px] leading-tight font-bold uppercase tracking-wide ${
                      isGoingDark ? 'text-[#7DD3FC]' : 'text-spire-gold'
                    }`}
                  >
                    {item.nameRu}
                  </h2>
                  {item.category === 'weapon' ? (
                    <span className="chamfer-tag px-2.5 py-1 bg-hellboy-crimson text-pure-white font-mono text-[10px] md:text-[11px] font-bold uppercase tracking-wider lining-nums shrink-0">
                      {item.damage} стресс
                    </span>
                  ) : (
                    <span className="chamfer-tag px-2.5 py-1 bg-spire-gold text-ink-void font-mono text-[10px] md:text-[11px] font-bold uppercase tracking-wider lining-nums shrink-0">
                      +{item.armorValue} Броня
                    </span>
                  )}
                </div>

                {item.range && (
                  <div className="font-mono text-[11px] font-bold uppercase tracking-wider text-ash-muted">
                    Дистанция:{' '}
                    <span className="text-bone-parchment">{item.range}</span>
                  </div>
                )}

                <p className="font-body text-[13px] md:text-[14px] leading-relaxed text-bone-parchment">
                  {item.description}
                </p>
              </div>

              {/* Clickable Tags */}
              {item.tags && item.tags.length > 0 && (
                <div
                  className={`pt-3 border-t flex flex-wrap gap-1.5 items-center ${
                    isGoingDark ? 'border-[#1e315c]' : 'border-stone-slate'
                  }`}
                >
                  <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-ash-muted mr-1">
                    Свойства:
                  </span>
                  {item.tags.map(t => (
                    <button
                      key={t}
                      type="button"
                      onClick={() =>
                        setSelectedTag(
                          resolveTagEntry(t, item.category === 'weapon' ? 'Оружие' : 'Броня')
                        )
                      }
                      className={`px-2 py-0.5 font-mono text-[10px] md:text-[11px] font-bold uppercase tracking-wider lining-nums cursor-pointer transition-colors border ${
                        isGoingDark
                          ? 'bg-[#03050b] text-[#7dd3fc] border-black hover:border-[#38bdf8] hover:text-white shadow-[2px_2px_0px_#000000]'
                          : 'chamfer-tag bg-ink-void text-spire-gold border-stone-slate hover:border-spire-gold hover:bg-hellboy-crimson hover:text-pure-white'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              )}
            </SpireCard>
          ))}
        </div>
      )}

      {/* Full Glossary of 29 Tags */}
      <SpireCard
        interactive={false}
        className={`p-5 md:p-8 space-y-6 ${
          isGoingDark ? '' : 'double-frame ink-shadow border-stone-slate'
        }`}
      >
        <div
          className={`flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b-2 ${
            isGoingDark ? 'border-black' : 'border-stone-slate'
          }`}
        >
          <div>
            <h2
              className={`font-condensed text-[24px] md:text-[30px] font-bold uppercase tracking-wide ${
                isGoingDark ? 'text-[#7DD3FC]' : 'text-spire-gold'
              }`}
            >
              Полный Справочник Свойств и Тегов ({allTags.length})
            </h2>
            <p className="font-body text-[13px] md:text-[14px] mt-1 text-ash-muted">
              Актуальные механические свойства оружия и брони согласно официальному глоссарию. Нажмите на карточку, чтобы открыть досье тега.
            </p>
          </div>

          <div className="w-full sm:w-72">
            <SpireInput
              size="sm"
              start={<Search size={14} />}
              placeholder="Фильтр свойств..."
              value={tagSearch}
              onValueChange={setTagSearch}
              clearLabel="Очистить фильтр"
              className="focus-within:ring-2 focus-within:ring-spire-gold"
            />
          </div>
        </div>

        <div className="flex flex-col gap-3.5 md:grid md:grid-cols-2 lg:grid-cols-3 md:gap-4">
          {filteredTags.map(t => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSelectedTag(t)}
              className={`text-left p-4 border-2 cursor-pointer transition-colors duration-100 flex flex-col justify-between gap-2 ${
                isGoingDark
                  ? 'bg-[#03050b] border-black shadow-[4px_4px_0px_#000000] hover:border-[#38bdf8] hover:shadow-[6px_6px_0px_#000000]'
                  : 'bg-ink-void border-stone-slate ink-shadow hover:border-spire-gold hover:crimson-shadow'
              }`}
            >
              <div className="w-full space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <span
                    className={`font-condensed text-xl font-bold uppercase leading-tight ${
                      isGoingDark ? 'text-[#7DD3FC]' : 'text-spire-gold'
                    }`}
                  >
                    {t.nameRu}
                  </span>
                  <span
                    className={`chamfer-tag px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider shrink-0 ${
                      t.type === 'Оружие'
                        ? 'bg-hellboy-crimson text-pure-white'
                        : 'bg-spire-gold text-ink-void'
                    }`}
                  >
                    {t.type}
                  </span>
                </div>
                <div className="font-mono text-[10px] uppercase tracking-wider text-ash-muted">
                  {t.nameEn}
                </div>
                <p className="font-body text-[12px] md:text-[13px] leading-relaxed text-bone-parchment">
                  {t.desc}
                </p>
              </div>
            </button>
          ))}
        </div>
      </SpireCard>

      {/* Tag Dossier Modal */}
      {selectedTag && (
        <SpireModalShell onClose={() => setSelectedTag(null)} maxWidthClass="sm:max-w-xl">
          <div
            className={`px-5 py-4 border-b-2 flex items-start justify-between gap-3 ${
              isGoingDark ? 'spire-modal-header border-black' : 'bg-ink-void border-stone-slate'
            }`}
          >
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1.5">
                <span
                  className={`chamfer-tag px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase ${
                    selectedTag.type === 'Оружие'
                      ? 'bg-hellboy-crimson text-pure-white'
                      : 'bg-spire-gold text-ink-void'
                  }`}
                >
                  Свойство: {selectedTag.type}
                </span>
                <span className="font-mono text-[11px] uppercase tracking-wider text-ash-muted">
                  {selectedTag.nameEn}
                </span>
              </div>
              <h3
                className={`font-condensed text-2xl md:text-3xl font-bold uppercase leading-none ${
                  isGoingDark ? 'text-[#7DD3FC]' : 'text-spire-gold'
                }`}
              >
                {selectedTag.nameRu}
              </h3>
            </div>

            <SpireButton
              variant="clear"
              size="sm"
              onClick={() => setSelectedTag(null)}
              aria-label="Закрыть описание тега"
              className="w-9 h-9 !px-0"
            >
              <X size={16} />
            </SpireButton>
          </div>

          <div className="p-5 md:p-6 space-y-5 overflow-y-auto">
            <div
              className={`p-4 border-2 border-l-4 ${
                isGoingDark
                  ? 'bg-[#03050b] border-black border-l-[#38bdf8] shadow-[4px_4px_0px_#000000]'
                  : 'bg-ink-void border-stone-slate border-l-hellboy-crimson ink-shadow'
              }`}
            >
              <p className="font-body text-[14px] leading-relaxed text-bone-parchment">
                {selectedTag.desc}
              </p>
            </div>

            {matchingItemsForSelectedTag.length > 0 && (
              <div className="space-y-2.5">
                <h4 className="font-mono text-[11px] font-bold uppercase tracking-wider text-spire-gold">
                  Встречается у снаряжения ({matchingItemsForSelectedTag.length}):
                </h4>
                <div className="flex flex-wrap gap-1.5">
                  {matchingItemsForSelectedTag.map(eq => (
                    <span
                      key={eq.id}
                      className="px-2.5 py-1 bg-ink-void border border-stone-slate font-mono text-[11px] text-bone-parchment"
                    >
                      {eq.nameRu}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div
            className={`px-5 py-3 border-t-2 flex justify-end ${
              isGoingDark ? 'bg-[#03060e] border-black' : 'bg-ink-void border-stone-slate'
            }`}
          >
            <SpireButton variant="crimson" size="sm" onClick={() => setSelectedTag(null)}>
              Закрыть
            </SpireButton>
          </div>
        </SpireModalShell>
      )}
    </div>
  );
};
