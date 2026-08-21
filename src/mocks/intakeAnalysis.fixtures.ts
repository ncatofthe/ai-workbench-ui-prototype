import type { ProjectIntakeAnalysisView } from '../view-models/ProjectBrief';

/**
 * Deterministic — the same fixture regardless of what the user typed. It
 * exists to demonstrate the Brief Review UI, not to claim any real
 * analysis happened. See MockWorkbenchDataSource.analyzeProjectIntake.
 */
export const INTAKE_ANALYSIS_FIXTURE: ProjectIntakeAnalysisView = {
  brief: {
    objective: 'Сайт бронирования гостиницы на первой береговой линии.',
    productSummary: 'Маркетинговый сайт отеля с системой бронирования номеров.',
    users: ['Гости отеля', 'Администрация отеля'],
    requirements: ['Каталог номеров', 'Онлайн-бронирование', 'Адаптивный интерфейс'],
    constraints: ['Использовать существующий backend'],
    references: [],
    assumptions: ['Выбор backend ещё не подтверждён'],
  },
  questions: [
    {
      id: 'auth-strategy',
      question: 'В существующем проекте уже есть авторизация. Использовать её или заменить?',
      reason: 'Решение влияет на backend и объём миграции.',
      required: true,
      options: [
        { id: 'reuse', label: 'Использовать существующую' },
        { id: 'replace', label: 'Создать новую' },
      ],
      allowsFreeText: true,
    },
  ],
};
