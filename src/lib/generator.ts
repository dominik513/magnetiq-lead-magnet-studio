import type { ContentBlock, GenerationInput, Project } from './types'
import { uid, pick } from './utils'

const b = (partial: Omit<ContentBlock, 'id'>): ContentBlock => ({
  id: uid('b'),
  ...partial,
})

function toneIntro(tone: GenerationInput['tone'], topic: string, audience: string): string {
  const map = {
    expert: `Этот материал создан для аудитории «${audience}» и помогает разобраться в теме «${topic}» без воды. Внутри — структура, конкретные шаги и практические рекомендации, которые можно применить сразу.`,
    friendly: `Если вам близка тема «${topic}», этот материал станет понятной опорой. Мы собрали всё по шагам, чтобы вам было легко разобраться и получить результат без перегруза.`,
    motivational: `Вы уже ближе к результату, чем кажется. Этот материал по теме «${topic}» поможет вам собрать мысли в систему, сделать первые шаги и уверенно двигаться вперёд.`,
    business: `Материал по теме «${topic}» ориентирован на практический результат для аудитории «${audience}». Фокус — на действиях, метриках и понятных решениях, которые можно внедрить быстро.`,
  }
  return map[tone]
}

function sectionTemplates(input: GenerationInput): { title: string; body: string; bullets: string[]; tip: string }[] {
  const { topic, audience, problem, result } = input
  const pool = [
    {
      title: 'С чего начать',
      body: `Первый шаг — зафиксировать исходную точку. Опишите, где вы находитесь сейчас, и какой результат по теме «${topic}» для вас действительно важен. Чёткая цель экономит время и убирает лишние действия.`,
      bullets: [
        `Определите главную цель по теме «${topic}».`,
        `Зафиксируйте одну ключевую метрику результата.`,
        'Выделите 20–30 минут на первый шаг уже сегодня.',
        'Уберите лишнее: оставьте только действия, которые влияют на результат.',
      ],
      tip: 'Фокус на одном приоритете даёт больше прогресса, чем попытка сделать всё сразу.',
    },
    {
      title: 'Главная проблема и её причина',
      body: `Аудитория «${audience}» часто сталкивается с проблемой: ${problem.toLowerCase()}. Важно не просто видеть симптом, а понять корень — именно там находится точка роста.`,
      bullets: [
        'Выпишите 3 признака, что проблема проявляется у вас.',
        'Определите, что вы уже пробовали и почему не сработало.',
        'Найдите одно узкое место, которое тормозит прогресс сильнее всего.',
        'Сформулируйте, как будет выглядеть ситуация «после».',
      ],
      tip: 'Когда проблема сформулирована точно, решение находится в разы быстрее.',
    },
    {
      title: 'Пошаговый план действий',
      body: `Чтобы прийти к результату «${result.toLowerCase()}», двигайтесь последовательно. Ниже — базовая структура, которую можно адаптировать под вашу ситуацию.`,
      bullets: [
        'Сделайте первый маленький шаг в течение 24 часов.',
        'Закрепите результат простым шаблоном или чек-листом.',
        'Проверьте, что работает, по конкретному критерию.',
        'Усильте работающий подход и повторите его.',
      ],
      tip: 'Регулярность важнее рывков: маленькие действия каждый день дают накопительный эффект.',
    },
    {
      title: 'Инструменты и ресурсы',
      body: 'Подготовьте простую систему, которая поддержит вас на пути к цели. Не нужны сложные инструменты — достаточно тех, которыми вы будете пользоваться регулярно.',
      bullets: [
        'Таблица или заметка для фиксации прогресса.',
        'Шаблон для повторяющихся задач.',
        'Список источников и примеров для вдохновения.',
        'Календарь с выделенным временем на ключевые действия.',
      ],
      tip: 'Лучший инструмент — тот, который вы реально открываете каждый день.',
    },
    {
      title: 'Частые ошибки',
      body: `На пути к теме «${topic}» многие совершают похожие ошибки. Зная их заранее, вы сэкономите время, деньги и энергию.`,
      bullets: [
        'Пытаться сделать всё идеально с первого раза.',
        'Брать слишком много задач одновременно.',
        'Игнорировать обратную связь от аудитории или клиентов.',
        'Откладывать запуск, ожидая «идеального момента».',
      ],
      tip: 'Ошибка — это данные. Фиксируйте выводы и корректируйте курс, а не начинайте с нуля.',
    },
    {
      title: 'Практическое задание',
      body: 'Примените материал на практике прямо сейчас. Короткое действие закрепляет знания лучше, чем ещё час чтения.',
      bullets: [
        'Выберите один раздел, который вам откликнулся сильнее всего.',
        'Запишите одно действие, которое вы сделаете сегодня.',
        'Определите срок и критерий выполнения.',
        'Поделитесь результатом с коллегой или наставником для accountability.',
      ],
      tip: 'Знания без применения быстро забываются. Одно действие сегодня ценнее идеального плана завтра.',
    },
    {
      title: 'Как закрепить результат',
      body: `Результат «${result.toLowerCase()}» становится устойчивым, когда есть система. Закрепите новые действия в привычном ритме.`,
      bullets: [
        'Проведите короткий разбор итогов раз в неделю.',
        'Повторяйте работающие шаги и фиксируйте их в виде шаблона.',
        'Отслеживайте прогресс по одной понятной метрике.',
        'Постепенно усложняйте задачу, когда база станет стабильной.',
      ],
      tip: 'Система побеждает мотивацию: настройте процесс так, чтобы ему было легко следовать.',
    },
  ]
  return pool
}

export function generateProject(input: GenerationInput): Project {
  const now = new Date().toISOString()
  const sections = sectionTemplates(input).slice(0, Math.max(3, Math.min(7, input.sectionsCount)))
  const ctaByGoal: Record<string, string> = {
    default: 'Хотите внедрить это под свою задачу? Свяжитесь с нами — поможем адаптировать материал и получить результат быстрее.',
  }
  const cta = input.goal
    ? `Следующий шаг: ${input.goal.charAt(0).toLowerCase() + input.goal.slice(1)}. Напишите нам, чтобы получить персональную рекомендацию и план внедрения.`
    : ctaByGoal.default

  const formatLabelMap: Record<string, string> = {
    checklist: 'Чек-лист',
    guide: 'Практический гайд',
    template: 'Шаблон',
    'mini-course': 'Мини-курс',
    infographic: 'Инфографика',
    workbook: 'Рабочая тетрадь',
  }

  const blocks: ContentBlock[] = [
    b({
      type: 'heading',
      content: input.name || input.topic,
      style: { fontSize: '3xl', fontWeight: 'bold', align: 'left', color: '#19172A', paddingY: 'md' },
    }),
    b({
      type: 'paragraph',
      content: `${formatLabelMap[input.format] || 'Материал'} для аудитории: ${input.audience}. Тема: ${input.topic}.`,
      style: { fontSize: 'lg', color: '#6B6885', paddingY: 'sm' },
    }),
    b({
      type: 'highlight',
      content: `Результат, который вы получите: ${input.result}. Материал подготовлен в ${input.tone === 'expert' ? 'экспертной' : input.tone === 'friendly' ? 'дружелюбной' : input.tone === 'motivational' ? 'мотивирующей' : 'деловой'} тональности.`,
      style: { paddingY: 'md' },
    }),
    b({
      type: 'subheading',
      content: 'Введение',
      style: { fontSize: '2xl', fontWeight: 'semibold', paddingY: 'sm' },
    }),
    b({
      type: 'paragraph',
      content: toneIntro(input.tone, input.topic, input.audience),
      style: { fontSize: 'base', color: '#35324D', paddingY: 'sm' },
    }),
    b({
      type: 'paragraph',
      content: `Главная проблема, которую мы здесь решаем: ${input.problem}. В конце вы получите понятный план и сможете двигаться к результату: ${input.result.toLowerCase()}.`,
      style: { fontSize: 'base', color: '#35324D', paddingY: 'sm' },
    }),
  ]

  sections.forEach((s, idx) => {
    blocks.push(
      b({
        type: 'subheading',
        content: `${idx + 1}. ${s.title}`,
        style: { fontSize: '2xl', fontWeight: 'semibold', paddingY: 'sm', color: '#19172A' },
      }),
      b({
        type: 'paragraph',
        content: s.body,
        style: { fontSize: 'base', color: '#35324D', paddingY: 'sm' },
      }),
      b({
        type: input.format === 'checklist' ? 'numbered-list' : 'bullet-list',
        content: '',
        items: s.bullets,
        style: { paddingY: 'sm' },
      }),
      b({
        type: 'tip',
        content: s.tip,
        style: { paddingY: 'md' },
      }),
    )
  })

  blocks.push(
    b({
      type: 'subheading',
      content: 'Итог',
      style: { fontSize: '2xl', fontWeight: 'semibold', paddingY: 'sm' },
    }),
    b({
      type: 'paragraph',
      content: `Теперь у вас есть структурированный материал по теме «${input.topic}». Главное — применить его на практике: выберите один шаг и сделайте его сегодня. Так вы быстрее придёте к результату: ${input.result.toLowerCase()}.`,
      style: { fontSize: 'base', color: '#35324D', paddingY: 'sm' },
    }),
    b({
      type: 'quote',
      content: pick([
        '«Сильный лид-магнит не просто информирует — он создаёт доверие и ведёт к действию».',
        '«Ценность материала измеряется не объёмом, а тем, насколько легко его применить».',
        '«Лучший маркетинг — это конкретная польза в правильный момент».',
      ]),
      style: { paddingY: 'md' },
    }),
    b({
      type: 'highlight',
      content: cta,
      style: { paddingY: 'md', background: '#F3F1FD' },
    }),
  )

  const palette = ['#7257E8', '#3B82F6', '#10B981', '#F59E0B', '#EC4899', '#8B5CF6']
  return {
    id: uid('prj'),
    name: input.name || input.topic,
    format: input.format,
    topic: input.topic,
    audience: input.audience,
    problem: input.problem,
    result: input.result,
    tone: input.tone,
    goal: input.goal,
    complexity: input.complexity,
    stylePreference: input.stylePreference,
    description: `Материал по теме «${input.topic}» для аудитории: ${input.audience}.`,
    blocks,
    createdAt: now,
    updatedAt: now,
    thumbnailColor: pick(palette),
  }
}
