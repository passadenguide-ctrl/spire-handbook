import React, { useState } from 'react';
import rulesData from '../../data/rules.json';
import { useRouter } from '../../router/RouterContext';
import { useTheme } from '../../theme/ThemeContext';
import { SpireCard, SpireTabs } from '@/components/ui';

interface FalloutExample {
  name: string;
  rule: string;
  example: string;
}

const DETAILED_FALLOUTS: Record<string, Record<'minor' | 'major' | 'severe', FalloutExample[]>> = {
  blood: {
    minor: [
      {
        name: "Кровотечение (Bleeding)",
        rule: "Вы получаете 1 стресс по Крови каждый раз, когда совершаете тяжелое физическое усилие, пока рану не перевяжут.",
        example: "В перестрелке с патрулем осколок стекла рассек предплечье персонажа. Он может бежать, но рукав пропитан кровью, а каждое подтягивание на канате заставляет зубы сжиматься от боли."
      },
      {
        name: "Хромота (Limp)",
        rule: "Вы не можете использовать навык Преследование для получения бонусных d10 до конца сессии.",
        example: "При падении с крыши в Дереликтусе персонаж подвернул лодыжку. Теперь уйти от погони бегом невозможно — приходится полагаться на хитрость или помощь товарищей."
      },
      {
        name: "Контузия и Звон в ушах (Concussion)",
        rule: "Сложность всех проверок Внимательности и Скрытности увеличена на 1.",
        example: "Рядом взорвалась граната Городской Стражи. Перед глазами плывут цветные круги, уши заложило гулом, и персонаж не слышит шагов подкрадывающегося сзади офицера."
      }
    ],
    major: [
      {
        name: "Тяжёлое Ранение / Сломанные кости (Broken Bones)",
        rule: "Вы навсегда теряете 1 постоянную ячейку сопротивления Крови до длительного хирургического или сакрального лечения.",
        example: "Удар алебарды аэльфирского рыцаря раздробил ключицу. Персонаж больше не может удерживать двуручное оружие, а любая новая атака грозит стать фатальной."
      },
      {
        name: "Внутреннее кровоизлияние (Internal Bleeding)",
        rule: "Каждый раз при получении стресса любого типа (даже по Разуму или Серебру) вы получаете +1 стресс по Крови.",
        example: "Отбитые легкие дают о себе знать: персонаж кашляет кровью не только в бою, но и когда нервничает на допросе или спорит на бирже."
      },
      {
        name: "Потеря сознания (Unconscious)",
        rule: "Персонаж падает без чувств до конца сцены или пока соратник не потратит действие на реанимацию.",
        example: "Потеряв слишком много крови, персонаж оседает на холодную брусчатку переулка. Соратникам приходится тащить его на себе сквозь оцепление."
      }
    ],
    severe: [
      {
        name: "Смертельное ранение (Mortal Wound)",
        rule: "Персонаж умирает через d6 раундов, если не применить высшую сакральную медицину Ладжанов.",
        example: "Пуля пробила грудную клетку навылет. Герой успевает сказать последние слова товарищам по ячейке и передать шифрованные бумаги восстания."
      },
      {
        name: "Калечащее увечье (Permanent Crippling)",
        rule: "Потеря конечности, слепота или паралич. Персонаж выбывает из строя как боец.",
        example: "Взрыв мортиры лишил персонажа правой руки. Если он выживет, ему придется заново учиться жить и переходить на штабную работу в Министерстве."
      }
    ]
  },
  mind: {
    minor: [
      {
        name: "Паранойя (Paranoia)",
        rule: "Вы не можете получать бонусные кости от помощи союзников при групповых действиях.",
        example: "После допроса в застенках Совета персонажу кажется, что даже соратники по ячейке смотрят на него с подозрением и готовы сдать за серебро."
      },
      {
        name: "Нервная дрожь (Tremors)",
        rule: "Любое действие, требующее мелкой моторики (взлом замков, прицеливание), получает сложность 1.",
        example: "Руки предательски трясутся от пережитого ужаса при встрече с порождением Сердца. Отмычка выскальзывает из пальцев и со звоном падает на пол."
      },
      {
        name: "Навязчивый шёпот (Obsessive Whispers)",
        rule: "-1d10 на все проверки с использованием сфер Академия или Порядок.",
        example: "В голове персонажа непрерывно звучит насмешливый голос, повторяющий имена его погибших предков и заглушающий речь собеседников."
      }
    ],
    major: [
      {
        name: "Панический психоз (Hysteria)",
        rule: "При виде опасности персонаж обязан немедленно бежать или забиться в угол.",
        example: "Увидев маску высшего магистра аэльфиров, дроу теряет контроль над собой, роняет заряженный пистоль и с диким криком бросается прочь."
      },
      {
        name: "Искажение реальности (Sensory Warp)",
        rule: "Мастер имеет право искажать для игрока описание окружающего мира, запахов и слов НИПов.",
        example: "Персонаж видит вместо лиц прохожих ухмыляющиеся стервятничьи клювы, а в шелесте ветра слышит приказы поджечь собственный дом."
      },
      {
        name: "Ретроградная амнезия (Amnesia)",
        rule: "Вы забываете события последних дней, имя ключевого связного или пароль от ячейки.",
        example: "Очнувшись в сыром подвале, персонаж не может вспомнить, кому он передал пакет с ядом и где находится явочная квартира."
      }
    ],
    severe: [
      {
        name: "Необратимое безумие (Complete Breakdown)",
        rule: "Разум персонажа окончательно ломается. Он переходит под управление Мастера.",
        example: "Погрузившись слишком глубоко в тайны Сердца, Мудрец осознает бессмысленность борьбы и растворяется в бесконечных туннелях, бормоча забытые формулы."
      }
    ]
  },
  silver: {
    minor: [
      {
        name: "Пустой кошель (Penniless)",
        rule: "У вас нет ни гроша. Вы не можете ничего купить или подкупить стражника до отдыха.",
        example: "В давке на Красном Рынке карманник срезал последний кошель. Приходится клянчить хлеб или рисковать, воруя в лавках."
      },
      {
        name: "Долг ростовщику (In Debt)",
        rule: "К вам приходят вышибалы синдиката с требованием вернуть долг с грабительским процентом.",
        example: "Двое громил из Серебряного Квартала ловят персонажа у подъезда: 'Ты задолжал господину Стольцу 50 монет. Завтра проценты вырастут вдвое'."
      }
    ],
    major: [
      {
        name: "Крупный долг мафии / Охота коллекторов",
        rule: "За вашу голову или имущество назначена награда криминальными гильдиями.",
        example: "Ростовщики продали ваш вексель гильдии охотников за головами. Теперь в темных переулках за персонажем следят арбалетчики."
      },
      {
        name: "Конфискация убежища (Foreclosure)",
        rule: "Власти или кредиторы арестовывают тайное убежище ячейки и всё снаряжение внутри.",
        example: "Придя на конспиративную квартиру, повстанцы обнаруживают на двери железную печать суда и вооруженный караул стражи."
      }
    ],
    severe: [
      {
        name: "Полное банкротство и долговая кабала",
        rule: "Вы абсолютно разорены. Закон аэльфиров обращает вас в долговое рабство.",
        example: "Имущество продано с молотка, счета заблокированы, а магистрат выписывает ордер на отправку персонажа на пожизненные каторжные Заводы."
      }
    ]
  },
  shadow: {
    minor: [
      {
        name: "Подозрение (Suspicion)",
        rule: "Сложность проверок Скрытности в этом районе увеличена на 1.",
        example: "Бдительный дворник заметил подозрительного дроу в дорогом плаще и шепнул квартальному надзирателю. Патрули начинают приглядываться к прохожим."
      },
      {
        name: "Хвост (Tailed)",
        rule: "За вами следует шпион аэльфиров или осведомитель другого культа.",
        example: "В витринах магазинов персонаж то и дело замечает одного и того же человека в сером картузе, держащегося на расстоянии пятидесяти шагов."
      }
    ],
    major: [
      {
        name: "Штурм конспиративной квартиры (Raid)",
        rule: "Одно из убежищ вашей ячейки рассекречено и прямо сейчас штурмуется карателями.",
        example: "Звук выбиваемой двери и свист пуль: Багровая Стража ворвалась в подвал пекарни. Приходится сжигать архивы и прыгать в окно."
      },
      {
        name: "Ориентировка с портретом (Wanted Poster)",
        rule: "Ваш портрет расклеен на всех углах. Появление на улицах грозит немедленным задержанием.",
        example: "Городские глашатаи зачитывают описание внешности персонажа, обещая 100 серебряных монет за любую информацию о его местонахождении."
      }
    ],
    severe: [
      {
        name: "Провал ячейки (Burned Out)",
        rule: "Министерство официально объявляет вас скомпрометированным. Вас казнят власти либо устранят свои же.",
        example: "Все связи оборваны, явки закрыты. Связной оставляет в тайнике одну пулю с выгравированным знаком сойки: спасти организацию можно только молчанием."
      }
    ]
  },
  reputation: {
    minor: [
      {
        name: "Грязные слухи (Scandal)",
        rule: "Проверки Принуждения и Обмана получают сложность 1 в этом сообществе.",
        example: "По району разошелся слух, что персонаж присвоил общие деньги или струсил в решающей драке. Соседи отводят глаза при встрече."
      },
      {
        name: "Остракизм (Shunned)",
        rule: "Местные жители отказываются говорить с вами или пускать на порог.",
        example: "Хозяин трактира 'Убитый Вол' заявляет: 'Таким, как ты, здесь не наливают. Убирайся, пока парни не выкинули тебя через перила'."
      }
    ],
    major: [
      {
        name: "Клеймо предателя (Branded Traitor)",
        rule: "Вас официально изгоняют из общины, гильдии или ордена. Поддержка аннулирована.",
        example: "Рыцари Северных Доков ломают меч персонажа на турнирной площади и срезают родовые знаки с его лат. Путь в доки для него закрыт."
      }
    ],
    severe: [
      {
        name: "Проклятый народом (Pariah)",
        rule: "Любой дроу плюнет вам под ноги, а бывшие друзья готовы сдать вас стражникам.",
        example: "Ваше имя становится синонимом предательства. Даже родная семья публично отрекается от вас перед алтарем Лунной Богини."
      }
    ]
  }
};

export const RulesAndTools: React.FC = () => {
  const { route, navigate } = useRouter();
  const { isGoingDark } = useTheme();
  const selectedResistance = route.rulesResistance || 'blood';
  const [selectedSeverity, setSelectedSeverity] = useState<'minor' | 'major' | 'severe'>('minor');

  const resistances = rulesData.resistances;
  const currentFalloutList = DETAILED_FALLOUTS[selectedResistance]?.[selectedSeverity] || [];
  const activeResistanceObj = resistances.find(r => r.id === selectedResistance);

  const severityLabelRu =
    selectedSeverity === 'minor' ? 'Малое' : selectedSeverity === 'major' ? 'Среднее' : 'Тяжёлое';

  return (
    <div className="flex flex-col gap-6 md:gap-10 text-bone-parchment">
      {/* First Block Header (Frameless per spec) */}
      <section className="space-y-3 py-1 md:py-2">
        {isGoingDark && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="spire-archive-stamp">ПОЛЕВОЕ РУКОВОДСТВО</span>
            <span className="font-mono text-[10px] md:text-[11px] font-bold uppercase tracking-[0.18em] text-[#7DD3FC]">
              ПРОТОКОЛЫ ОПЕРАТИВНИКА
            </span>
          </div>
        )}

        <h1
          className={`font-condensed text-[28px] sm:text-[34px] md:text-[44px] leading-tight md:leading-none font-bold uppercase tracking-wide ${
            isGoingDark ? 'text-[#7DD3FC]' : 'text-spire-gold'
          }`}
        >
          Механики, Сложность и Последствия
        </h1>

        <p className="font-body text-[14px] md:text-[15px] max-w-3xl leading-relaxed text-bone-parchment">
          В Spire все проверки строятся на броске d10, где учитывается наивысшая кость. Когда персонаж рискует или терпит неудачу, он накапливает{' '}
          <strong className="text-spire-gold">Стресс</strong> по одной из 5 характеристик сопротивления. Каждый раз при получении стресса Мастер бросает d10: если результат меньше накопленного стресса — наступает конкретное нарративное{' '}
          <strong className="text-spire-gold">Последствие</strong>.
        </p>
      </section>

      {/* Top Row: Pool & Difficulty (0-1-2) vs d10 Outcomes Table */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
        {/* Left Column: Pool & Difficulty 0-1-2 */}
        <SpireCard
          interactive={false}
          className={`p-5 md:p-6 space-y-5 ${
            isGoingDark ? '' : 'double-frame ink-shadow border-stone-slate'
          }`}
        >
          <div className={`border-b-2 pb-3 ${isGoingDark ? 'border-black' : 'border-stone-slate'}`}>
            <h2
              className={`font-condensed text-[22px] md:text-[26px] font-bold uppercase tracking-wide ${
                isGoingDark ? 'text-[#7dd3fc]' : 'text-spire-gold'
              }`}
            >
              1. Сборка пула и сложность 0–1–2
            </h2>
            <p className="font-body text-[13px] mt-1 text-ash-muted">
              Как рассчитывается пул костей и как сложность задачи меняет правила броска.
            </p>
          </div>

          <div className="space-y-3">
            <div
              className={`p-4 border-2 space-y-1.5 ${
                isGoingDark ? 'bg-[#03050b] border-black shadow-[3px_3px_0px_#000000]' : 'bg-ink-void border-stone-slate'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-condensed font-bold text-lg uppercase tracking-wide lining-nums text-[#86efac]">
                  Сложность 0 (Стандартная)
                </span>
                <span className="chamfer-tag px-2 py-0.5 bg-ink-charcoal border border-stone-slate font-mono text-[10px] font-bold uppercase tracking-wider lining-nums text-[#86efac]">
                  Без штрафов
                </span>
              </div>
              <p className="font-body text-[13px] md:text-[14px] leading-relaxed text-bone-parchment">
                Обычная проверка в спокойной обстановке, где у персонажа есть базовые шансы на успех.
              </p>
              <p className="font-body text-[12px] pt-2 border-t border-stone-slate text-ash-muted">
                <strong className="text-bone-parchment">Примеры:</strong> взлом хлипкого замка в Дереликтусе; покупка патронов у знакомого торговца; рукопашная драка один на один в переулке.
              </p>
            </div>

            <div
              className={`p-4 border-2 space-y-1.5 ${
                isGoingDark ? 'bg-[#03050b] border-black shadow-[3px_3px_0px_#000000]' : 'bg-ink-void border-stone-slate'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-condensed font-bold text-lg uppercase tracking-wide lining-nums text-spire-gold">
                  Сложность 1 (Сложная)
                </span>
                <span className="chamfer-tag px-2 py-0.5 bg-spire-gold text-ink-void font-mono text-[10px] font-bold uppercase tracking-wider lining-nums">
                  -1d10 из пула
                </span>
              </div>
              <p className="font-body text-[13px] md:text-[14px] leading-relaxed text-bone-parchment">
                Действие совершается под давлением, против подготовленного врага или в неблагоприятных условиях.
              </p>
              <p className="font-body text-[12px] pt-2 border-t border-stone-slate text-ash-muted">
                <strong className="text-bone-parchment">Примеры:</strong> взлом сейфа, когда по коридору приближаются шаги патруля; стрельба сквозь ядовитый дым Заводов; побег от стражи по скользким крышам во время дождя.
              </p>
            </div>

            <div
              className={`p-4 border-2 space-y-1.5 ${
                isGoingDark ? 'bg-[#03050b] border-black shadow-[3px_3px_0px_#000000]' : 'bg-ink-void border-stone-slate'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-condensed font-bold text-lg uppercase tracking-wide lining-nums text-bone-parchment">
                  Сложность 2 (Крайне сложная)
                </span>
                <span className="chamfer-tag px-2 py-0.5 bg-hellboy-crimson text-pure-white font-mono text-[10px] font-bold uppercase tracking-wider lining-nums">
                  -2d10 из пула
                </span>
              </div>
              <p className="font-body text-[13px] md:text-[14px] leading-relaxed text-bone-parchment">
                Почти невозможная задача, сопротивление элитного противника или смертельно опасная среда.
              </p>
              <p className="font-body text-[12px] pt-2 border-t border-stone-slate text-ash-muted">
                <strong className="text-bone-parchment">Примеры:</strong> попытка обмануть верховного судью аэльфиров в зале суда; прыжок через 15-метровую пропасть в Насесте при ураганном ветре; атака паладинов в лоб.
              </p>
            </div>
          </div>

          {/* Negative Pool Step Downgrade Rule */}
          <div
            className={`p-4 border-2 border-l-4 ${
              isGoingDark
                ? 'bg-[#03050b] border-black border-l-[#38bdf8] shadow-[3px_3px_0px_#000000]'
                : 'bg-ink-void border-stone-slate border-l-hellboy-crimson'
            }`}
          >
            <div className="space-y-2">
              <h3 className="font-condensed text-[15px] font-bold uppercase tracking-wider text-spire-gold">
                Важнейшее правило: Отрицательный пул костей
              </h3>
              <p className="font-body text-[13px] leading-relaxed text-bone-parchment">
                Если штраф за сложность опускает ваш пул до 0 или ниже,{' '}
                <strong>вы всё равно бросаете 1 кость d10</strong>. За каждое очко сложности ниже нуля результат сдвигается на одну ступень вниз:
              </p>
              <div className="flex flex-wrap items-center gap-1.5 font-mono text-[10px] font-bold uppercase lining-nums">
                <span className="px-2 py-0.5 bg-ink-charcoal border border-spire-gold text-spire-gold">
                  10 ➔ 8–9 (Успех)
                </span>
                <span className="text-ash-muted">➔</span>
                <span className="px-2 py-0.5 bg-ink-charcoal border border-stone-slate text-bone-parchment">
                  8–9 ➔ 6–7 (Ценой)
                </span>
                <span className="text-ash-muted">➔</span>
                <span className="chamfer-tag px-2 py-0.5 bg-hellboy-crimson text-pure-white">
                  6–7 ➔ 2–5 (Провал)
                </span>
              </div>
            </div>
          </div>
        </SpireCard>

        {/* Right Column: d10 Outcomes Table */}
        <SpireCard
          interactive={false}
          className={`p-5 md:p-6 space-y-5 flex flex-col justify-between ${
            isGoingDark ? '' : 'double-frame ink-shadow border-stone-slate'
          }`}
        >
          <div className="space-y-4">
            <div className={`border-b-2 pb-3 ${isGoingDark ? 'border-black' : 'border-stone-slate'}`}>
              <h2
                className={`font-condensed text-[22px] md:text-[26px] font-bold uppercase tracking-wide ${
                  isGoingDark ? 'text-[#7dd3fc]' : 'text-spire-gold'
                }`}
              >
                2. Таблица исходов d10
              </h2>
              <p className="font-body text-[13px] mt-1 text-ash-muted">
                Результат проверки всегда определяется по наивысшему выпавшему значению на костях.
              </p>
            </div>

            <div className={`overflow-x-auto border-2 ${isGoingDark ? 'border-black' : 'border-stone-slate'}`}>
              <table className="w-full text-left border-collapse">
                <thead
                  className={`font-mono text-[10px] md:text-[11px] uppercase tracking-wider border-b-2 ${
                    isGoingDark
                      ? 'bg-[#03050b] text-[#7dd3fc] border-black'
                      : 'bg-ink-void text-spire-gold border-stone-slate'
                  }`}
                >
                  <tr>
                    <th className="p-3">Кость</th>
                    <th className="p-3">Исход проверки</th>
                    <th className="p-3">Стресс</th>
                    <th className="p-3 hidden sm:table-cell">Описание</th>
                  </tr>
                </thead>
                <tbody className="divide-y-2 divide-stone-slate font-body text-[12px]">
                  <tr className="bg-ink-charcoal">
                    <td className="p-3 align-top">
                      <span className="chamfer-tag inline-block px-2 py-0.5 bg-hellboy-crimson text-pure-white font-mono font-bold text-[11px]">
                        1
                      </span>
                    </td>
                    <td className="p-3 align-top font-bold text-bone-parchment">Критический провал</td>
                    <td className="p-3 align-top font-mono text-[11px] font-bold text-spire-gold">ДВОЙНОЙ</td>
                    <td className="p-3 align-top text-ash-muted hidden sm:table-cell">
                      Катастрофическая неудача. Оружие ломается, позиция раскрыта, урон удваивается.
                    </td>
                  </tr>
                  <tr className="bg-ink-void">
                    <td className="p-3 align-top">
                      <span className="inline-block px-2 py-0.5 bg-ink-charcoal border border-stone-slate text-bone-parchment font-mono font-bold text-[11px]">
                        2–5
                      </span>
                    </td>
                    <td className="p-3 align-top font-bold text-bone-parchment">Провал</td>
                    <td className="p-3 align-top font-mono text-[11px] text-ash-muted">Обычный</td>
                    <td className="p-3 align-top text-ash-muted hidden sm:table-cell">
                      Действие не удалось. Вы получаете стресс от текущей ситуации или врага.
                    </td>
                  </tr>
                  <tr className="bg-ink-charcoal">
                    <td className="p-3 align-top">
                      <span className="inline-block px-2 py-0.5 bg-ink-void border border-spire-gold text-spire-gold font-mono font-bold text-[11px]">
                        6–7
                      </span>
                    </td>
                    <td className="p-3 align-top font-bold text-spire-gold">Успех, но ценой</td>
                    <td className="p-3 align-top font-mono text-[11px] text-spire-gold">Обычный</td>
                    <td className="p-3 align-top text-ash-muted hidden sm:table-cell">
                      Вы добиваетесь цели, но платите за это: получаете стресс от напряжения или врага.
                    </td>
                  </tr>
                  <tr className="bg-ink-void">
                    <td className="p-3 align-top">
                      <span className="inline-block px-2 py-0.5 bg-ink-charcoal border border-[#86efac]/70 text-[#86efac] font-mono font-bold text-[11px]">
                        8–9
                      </span>
                    </td>
                    <td className="p-3 align-top font-bold text-[#86efac]">Чистый успех</td>
                    <td className="p-3 align-top font-mono text-[11px] text-[#86efac]">Без стресса</td>
                    <td className="p-3 align-top text-ash-muted hidden sm:table-cell">
                      Безупречный результат. Задача выполнена, стресса нет.
                    </td>
                  </tr>
                  <tr className="bg-ink-charcoal">
                    <td className="p-3 align-top">
                      <span className="chamfer-tag inline-block px-2 py-0.5 bg-spire-gold text-ink-void font-mono font-bold text-[11px]">
                        10
                      </span>
                    </td>
                    <td className="p-3 align-top font-bold text-spire-gold">Критический успех</td>
                    <td className="p-3 align-top font-mono text-[11px] text-spire-gold">+1 цели</td>
                    <td className="p-3 align-top text-ash-muted hidden sm:table-cell">
                      Триумф. Если вы наносите урон врагу, добавьте +1 стресс за каждую 10 на костях.
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div
            className={`p-3.5 border-2 border-l-4 font-mono text-[11px] uppercase tracking-wider text-ash-muted ${
              isGoingDark
                ? 'bg-[#03050b] border-black border-l-[#38bdf8]'
                : 'bg-ink-void border-stone-slate border-l-hellboy-crimson'
            }`}
          >
            Проверка на Мастере (Fallout Check): после получения стресса бросок d10 меньше общего стресса запускает Последствие.
          </div>
        </SpireCard>
      </div>

      {/* Interactive Atlas of 5 Resistance Tracks & 3 Severities */}
      <SpireCard
        interactive={false}
        className={`p-5 md:p-8 space-y-6 ${
          isGoingDark ? '' : 'double-frame crimson-shadow border-stone-slate'
        }`}
      >
        <div
          className={`border-b-2 pb-4 flex flex-col xl:flex-row justify-between items-start xl:items-center gap-4 ${
            isGoingDark ? 'border-black' : 'border-stone-slate'
          }`}
        >
          <div>
            <h2
              className={`font-condensed text-[24px] md:text-[30px] font-bold uppercase tracking-wide ${
                isGoingDark ? 'text-[#7DD3FC]' : 'text-spire-gold'
              }`}
            >
              3. Интерактивный Атлас Последствий (5 треков)
            </h2>
            <p className="font-body text-[13px] md:text-[14px] mt-1 text-ash-muted">
              Выберите трек сопротивления и степень тяжести последствий ({severityLabelRu}), чтобы увидеть правила и примеры из игры.
            </p>
          </div>

          <SpireTabs<'minor' | 'major' | 'severe'>
            aria-label="Степень тяжести последствий"
            value={selectedSeverity}
            onValueChange={setSelectedSeverity}
            size="sm"
            wrapperClassName="shrink-0"
            options={[
              { value: 'minor', label: 'Малое (-3 стресса)' },
              { value: 'major', label: 'Среднее (-5 стресса)' },
              { value: 'severe', label: 'Тяжёлое (-7)' },
            ]}
          />
        </div>

        <SpireTabs<string>
          aria-label="Тип сопротивления"
          value={selectedResistance}
          onValueChange={resId => navigate({ tab: 'rules', rulesResistance: resId }, { replace: true })}
          size="sm"
          options={resistances.map(res => ({
            value: res.id,
            label: `${res.nameRu} (${res.nameEn})`,
          }))}
        />

        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-wider">
            <span className="text-ash-muted">
              Трек: <strong className="text-spire-gold">{activeResistanceObj?.nameRu}</strong> —{' '}
              <span className="normal-case font-body text-bone-parchment">{activeResistanceObj?.desc}</span>
            </span>
            <span className="chamfer-tag px-2.5 py-1 bg-hellboy-crimson text-pure-white font-bold shrink-0 self-start sm:self-center">
              {selectedSeverity === 'minor'
                ? 'Снимает 3 стресса'
                : selectedSeverity === 'major'
                  ? 'Снимает 5 стресса'
                  : 'Снимает 7 стресса / выбывание'}
            </span>
          </div>

          <div className="flex flex-col gap-4 md:grid md:grid-cols-2 lg:grid-cols-3 md:gap-5">
            {currentFalloutList.map((fo, idx) => (
              <SpireCard key={idx} className="p-4 md:p-5 flex flex-col justify-between space-y-3">
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <h3
                      className={`font-condensed text-xl font-bold uppercase leading-tight ${
                        isGoingDark ? 'text-[#7DD3FC]' : 'text-spire-gold'
                      }`}
                    >
                      {fo.name}
                    </h3>
                    <span
                      className={`chamfer-tag px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider shrink-0 ${
                        selectedSeverity === 'severe'
                          ? 'bg-spire-gold text-ink-void'
                          : selectedSeverity === 'major'
                            ? 'bg-hellboy-crimson text-pure-white'
                            : 'bg-ink-void border border-stone-slate text-bone-parchment'
                      }`}
                    >
                      {severityLabelRu}
                    </span>
                  </div>

                  <p className="font-body text-[13px] md:text-[14px] font-medium leading-relaxed text-bone-parchment pb-3 border-b border-stone-slate">
                    {fo.rule}
                  </p>

                  <blockquote
                    className={`border-l-2 md:border-l-4 pl-3 md:pl-3.5 py-0.5 font-flavor text-[16px] md:text-[17px] leading-relaxed ${
                      isGoingDark ? 'border-[#38BDF8] text-[#cbd5e1]' : 'border-hellboy-crimson text-bone-parchment'
                    }`}
                  >
                    <span className="not-italic font-mono text-[10px] font-bold uppercase tracking-wider text-spire-gold block mb-1">
                      Пример за столом:
                    </span>
                    «{fo.example}»
                  </blockquote>
                </div>
              </SpireCard>
            ))}
          </div>
        </div>
      </SpireCard>

      {/* Bottom Row: Stress Removal vs Divine / Occult Magic & Group Checks */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
        <SpireCard
          interactive={false}
          className={`p-5 md:p-6 space-y-4 ${
            isGoingDark ? '' : 'double-frame ink-shadow border-stone-slate'
          }`}
        >
          <h2
            className={`font-condensed text-[22px] md:text-[26px] font-bold uppercase tracking-wide ${
              isGoingDark ? 'text-[#7dd3fc]' : 'text-spire-gold'
            }`}
          >
            Снятие Стресса (Stress Relief)
          </h2>
          <p className="font-body text-[12px] md:text-[14px] leading-relaxed text-ash-muted">
            Стресс — это абстрактное давление, которое превращается в конкретные травмы при наступлении Последствий. Избавиться от него можно тремя путями:
          </p>
          <ul className="space-y-3 font-body text-[12px] md:text-[13px]">
            <li
              className={`p-3.5 border-2 ${
                isGoingDark ? 'bg-[#03050b] border-black shadow-[3px_3px_0_#000000]' : 'bg-ink-void border-stone-slate'
              }`}
            >
              <strong className="font-mono text-[11px] uppercase tracking-wider text-spire-gold block mb-1">
                1. Залечь на дно (Lie Low)
              </strong>
              Снимает <strong>весь</strong> накопленный стресс. Однако персонаж полностью выпадает из сюжета на несколько дней, а враги и сюжет развиваются бесконтрольно.
            </li>
            <li
              className={`p-3.5 border-2 ${
                isGoingDark ? 'bg-[#03050b] border-black shadow-[3px_3px_0_#000000]' : 'bg-ink-void border-stone-slate'
              }`}
            >
              <strong className="font-mono text-[11px] uppercase tracking-wider text-spire-gold block mb-1">
                2. Сброс напряжения (Blow Off Steam)
              </strong>
              Посещение подпольного доктора (Кровь), ростовщика (Серебро) или церковной исповедальни (Разум). Снимает <strong>d3, d6 или d8</strong> стресса в зависимости от потраченных ресурсов.
            </li>
            <li
              className={`p-3.5 border-2 ${
                isGoingDark ? 'bg-[#03050b] border-black shadow-[3px_3px_0_#000000]' : 'bg-ink-void border-stone-slate'
              }`}
            >
              <strong className="font-mono text-[11px] uppercase tracking-wider text-spire-gold block mb-1">
                3. Отдушина (Refresh)
              </strong>
              Совершение действия, уникального для вашего класса или дополнительного продвижения (например, пьяный дебош Рыцаря или выгодная сделка Азурита). Снимает <strong>d3, d6 или d8</strong> стресса.
            </li>
          </ul>
        </SpireCard>

        <SpireCard
          interactive={false}
          className={`p-5 md:p-6 space-y-4 ${
            isGoingDark ? '' : 'double-frame ink-shadow border-stone-slate'
          }`}
        >
          <h2
            className={`font-condensed text-[22px] md:text-[26px] font-bold uppercase tracking-wide ${
              isGoingDark ? 'text-[#7dd3fc]' : 'text-spire-gold'
            }`}
          >
            Магия, Групповые проверки и Связи
          </h2>

          <div className="space-y-3 font-body text-[12px] md:text-[13px]">
            <div
              className={`p-3.5 border-2 ${
                isGoingDark ? 'bg-[#03050b] border-black shadow-[3px_3px_0_#000000]' : 'bg-ink-void border-stone-slate'
              }`}
            >
              <h3 className="font-mono text-[11px] font-bold uppercase tracking-wider text-spire-gold mb-1">
                Сакральная vs Оккультная Магия
              </h3>
              <p className="leading-relaxed text-bone-parchment">
                <strong>Сакральная магия (Divine)</strong> санкционирована богами и не требует броска на сотворение: вы просто отмечаете стресс и применяете эффект.{' '}
                <strong>Оккультная магия (Occult)</strong> взламывает ткань реальности: требует броска d10, а при неудаче наносит минимум d6 стресса.
              </p>
            </div>

            <div
              className={`p-3.5 border-2 ${
                isGoingDark ? 'bg-[#03050b] border-black shadow-[3px_3px_0_#000000]' : 'bg-ink-void border-stone-slate'
              }`}
            >
              <h3 className="font-mono text-[11px] font-bold uppercase tracking-wider text-spire-gold mb-1">
                Групповые Проверки
              </h3>
              <p className="leading-relaxed text-bone-parchment">
                За каждого напарника с подходящим навыком или сферой добавьте +1d10 к пулу. Но в случае неудачи напарники получают такой же стресс! При скрытных операциях выбирается Лидер группы: его успех дарует остальным Мастерство.
              </p>
            </div>

            <div
              className={`p-3.5 border-2 ${
                isGoingDark ? 'bg-[#03050b] border-black shadow-[3px_3px_0_#000000]' : 'bg-ink-void border-stone-slate'
              }`}
            >
              <h3 className="font-mono text-[11px] font-bold uppercase tracking-wider text-spire-gold mb-1">
                Уровни Связей (Bonds)
              </h3>
              <p className="leading-relaxed text-bone-parchment">
                • <strong>Личные (Individual):</strong> конкретный союзник, друг или должник.<br />
                • <strong>Уличные (Street):</strong> банда, цех или община района.<br />
                • <strong>Городские (City):</strong> синдикат, влиятельная гильдия или фракция Совета.
              </p>
            </div>
          </div>
        </SpireCard>
      </div>
    </div>
  );
};
