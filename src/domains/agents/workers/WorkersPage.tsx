import { UnavailableNotice } from '../../../components/ui/UnavailableNotice';

/**
 * Gate I Core Product Screens, Part H. A Worker is a persistent competence
 * identity that may use different runtimes/models over time — genuinely
 * different from a runtime session (Agents/Runtimes) or a single project's
 * live agent (Agents/Team). No such persistent identity exists in the
 * current frontend datasource: every agent fixture is scoped to one
 * project's one attempt, with no cross-project/cross-session identity to
 * link. Fabricating a "worker" by, say, grouping agents with the same role
 * would silently claim a persistent identity the data doesn't actually
 * support — so this stays a real, findable product location with an
 * honest unavailable state instead.
 */
export function WorkersPage() {
  return (
    <UnavailableNotice
      title="Worker пока не появился как самостоятельная сущность"
      description="Worker — это устойчивая компетентностная идентичность, которая со временем может использовать разные runtime и модели. Сегодняшний источник данных не хранит такую связь между проектами и попытками — только состояние одного агента в рамках одного проекта. Показывать здесь список было бы выдумыванием истории, которой не существует."
      futureFields={['Компетенции', 'История назначений', 'Текущее назначение', 'Текущий runtime', 'Сертификация / показатели']}
    />
  );
}
