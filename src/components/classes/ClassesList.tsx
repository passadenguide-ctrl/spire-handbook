import React from 'react';
import { CharacterClass } from '../../types/game';
import { ClassCard } from './ClassCard';
import { ClassModal } from './ClassModal';
import classesData from '../../data/classes.json';
import { useRouter } from '../../router/RouterContext';
import { useTheme } from '../../theme/ThemeContext';
import { SpireCard } from '@/components/ui';

export const ClassesList: React.FC = () => {
  const { route, openClassModal, closeClassModal } = useRouter();
  const { isGoingDark } = useTheme();
  const classes: CharacterClass[] = classesData as CharacterClass[];

  const selectedIndex = route.classId ? classes.findIndex(c => c.id === route.classId) : -1;
  const selectedClass = selectedIndex >= 0 ? classes[selectedIndex] : null;

  const handlePrevClass = () => {
    if (selectedIndex < 0 || classes.length < 2) return;
    const prevIdx = (selectedIndex - 1 + classes.length) % classes.length;
    openClassModal(classes[prevIdx].id);
  };

  const handleNextClass = () => {
    if (selectedIndex < 0 || classes.length < 2) return;
    const nextIdx = (selectedIndex + 1) % classes.length;
    openClassModal(classes[nextIdx].id);
  };

  return (
    <div className="flex flex-col gap-6 md:gap-10">
      {/* First Block Header (Frameless per spec) */}
      <section className="flex flex-col md:flex-row md:items-center justify-between gap-4 py-1 md:py-2">
        <div className="space-y-2 md:space-y-3 max-w-3xl">
          {isGoingDark && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="spire-archive-stamp">ДЕЛА КЛАССОВ</span>
              <span className="font-mono text-[10px] md:text-[11px] font-bold uppercase tracking-[0.18em] text-[#7DD3FC]">
                ДОПУСК: АГЕНТ МИНИСТЕРСТВА
              </span>
            </div>
          )}

          <h1
            className={`font-condensed text-[30px] md:text-[44px] leading-none font-bold uppercase tracking-wide ${
              isGoingDark ? 'text-[#f0f6ff]' : 'text-spire-gold'
            }`}
          >
            Классы Персонажей Шпиля
          </h1>

          <p className={`font-body text-[14px] md:text-[15px] leading-relaxed ${isGoingDark ? 'text-[#cbd5e1]' : 'text-bone-parchment'}`}>
            Каждый класс — это тайная роль дроу в восстании против аэльфирских угнетателей. Выберите класс, чтобы изучить его уникальные ключевые механики, стартовые характеристики и разветвлённое древо продвижений.
          </p>
        </div>

        <div
          className={`shrink-0 self-start md:self-center px-3.5 py-2 font-mono text-[11px] md:text-[12px] font-bold uppercase tracking-wider lining-nums border-2 ${
            isGoingDark
              ? 'bg-[#03050b] border-black shadow-[3px_3px_0px_#000000] text-[#7dd3fc]'
              : 'chamfer-tag bg-ink-void border-stone-slate text-spire-gold'
          }`}
        >
          Всего классов: <span className="text-pure-white">{classes.length}</span>
        </div>
      </section>

      {/* Grid of Classes (All 14 preserved from build data) */}
      <div className="flex flex-col gap-4 md:grid md:grid-cols-2 lg:grid-cols-3 md:gap-6">
        {classes.map(characterClass => (
          <ClassCard
            key={characterClass.id}
            characterClass={characterClass}
            onSelect={cls => openClassModal(cls.id)}
          />
        ))}
      </div>

      {/* Detailed Dossier Modal */}
      {selectedClass && (
        <ClassModal
          key={selectedClass.id}
          characterClass={selectedClass}
          onClose={closeClassModal}
          onPrev={classes.length > 1 ? handlePrevClass : undefined}
          onNext={classes.length > 1 ? handleNextClass : undefined}
        />
      )}
    </div>
  );
};
