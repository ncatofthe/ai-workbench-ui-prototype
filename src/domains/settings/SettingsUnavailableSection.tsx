import type { SettingsSectionDescriptor, SettingsSectionId } from '../../contracts/settings-domains';
import { UnavailableNotice } from '../../components/ui/UnavailableNotice';

const SECTION_DESCRIPTIONS: Partial<Record<SettingsSectionId, string>> = {
  general: 'Общие настройки профиля исполнения появятся, когда у Workbench будет реальная конфигурация для чтения/записи.',
  execution: 'Профиль исполнения (local/hybrid), routing policy и предпочтения запуска сегодня не читаются и не пишутся откуда-либо — показывать переключатели без полномочий было бы нечестно.',
  providers: 'Provider — это не Runtime. Подключение Ollama/Anthropic/OpenAI и будущих провайдеров появится здесь, когда будет реальный backend для авторизации — без фейкового сохранения API-ключей.',
  models: 'Каталог моделей появится вместе с реальным источником данных о моделях — сегодня выбор модели не является полномочием фронтенда. Model ≠ Provider ≠ Runtime ≠ Role.',
  browser: 'Настройки Browser QA появятся вместе с реальной конфигурацией браузерного runtime.',
  skills: 'Управление навыками на уровне настроек появится вместе с capability registry — см. раздел «Навыки» в главной навигации.',
  connections: 'Внешние подключения появятся, когда будет реальная интеграция — GitHub, Figma, MCP-серверы и подобные соединения не эмулируются.',
  security: 'Политики безопасности появятся вместе с реальным источником авторизации.',
  credentials: 'Хранилище credentials появится вместе с реальным backend — сегодня здесь нет ни чтения, ни записи секретов. Раздел не хранит и не показывает реальные секреты.',
  approvals: 'Очередь approvals появится, когда появится реальный процесс подтверждения.',
  'finance-policy': 'Финансовые политики появятся вместе с реальным Finance-контуром — см. «Компания → Финансы».',
  'company-policy': 'Политики компании появятся вместе с реальным источником данных о компании.',
  advanced: 'Расширенные настройки появятся по мере роста конфигурируемой поверхности Workbench.',
};

/** Gate I Dense Product Completion, Parts M/N/Q/R — the future-ready field shape for sections richer than a one-line note deserves. */
const SECTION_FUTURE_FIELDS: Partial<Record<SettingsSectionId, readonly string[]>> = {
  providers: ['Provider', 'Статус подключения', 'Метод авторизации', 'Здоровье', 'Приватность (локально / облако)', 'Бюджет', 'Доступные модели'],
  models: ['Имя', 'Provider', 'Доступность', 'Context window', 'Управление reasoning', 'Routing allowance', 'Role affinity', 'Оценка локальных ресурсов', 'Cost / capacity'],
  connections: ['Сервис', 'Аккаунт', 'Метод авторизации', 'Статус credential', 'Разрешения', 'Здоровье', 'Сессия', 'Scope', 'Возможности'],
  security: ['Credentials', 'Sessions', 'Permissions', 'Approvals', 'Secrets Audit'],
  credentials: ['Scope: GLOBAL', 'Scope: ORGANIZATION', 'Scope: CLIENT', 'Scope: PROJECT', 'Scope: WORKITEM', 'Scope: SESSION'],
  browser: ['STUDIO_CONTROL', 'USER_CONTROL', 'SHARED_OBSERVATION', 'WAITING_FOR_USER', 'LOCKED', 'EXPIRED'],
};

export interface SettingsUnavailableSectionProps {
  section: SettingsSectionDescriptor;
}

/**
 * Gate I Core Product Screens, Part N: "future sections must be hidden or
 * shown as clearly unavailable... do not create fake toggles that do
 * nothing." One shared pane for every `SettingsSectionId` without a real
 * implementation, instead of 14 near-identical bespoke pages. Gate I
 * Dense Product Completion adds richer `futureFields` for the sections
 * whose future shape is specifically named in the brief (Providers/
 * Models/Connections/Security/Credentials/Browser's external-session
 * status vocabulary) — still never a working control, only a clearer
 * structural preview.
 */
export function SettingsUnavailableSection({ section }: SettingsUnavailableSectionProps) {
  const description = SECTION_DESCRIPTIONS[section.id] ?? 'Этот раздел настроек пока не подключён к реальному источнику данных.';
  return <UnavailableNotice title={section.label} description={description} futureFields={SECTION_FUTURE_FIELDS[section.id]} />;
}
