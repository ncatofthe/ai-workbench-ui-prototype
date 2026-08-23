import { FutureDomainShell } from '../../components/ui/FutureDomainShell';
import styles from './OperationsPage.module.css';

const SECTIONS = [
  { title: 'Active', description: 'Текущие внешние действия и активные подключения — сводка на один экран.' },
  { title: 'Browser', description: 'Состояние управляемого браузерного runtime — не универсальный веб-браузер, а рабочий инструмент Workbench.' },
  { title: 'Connections', description: 'Подключённые внешние сервисы: статус, метод авторизации, здоровье, возможности.' },
  { title: 'Sessions', description: 'Внешние сессии (ExternalSession) — кто их начал, когда, текущий статус.' },
  { title: 'External Actions', description: 'Журнал внешних действий (ExternalActionIntent) — что было запрошено и с каким результатом.' },
  { title: 'Infrastructure', description: 'Хосты и вычислительные ресурсы, задействованные вне Studio-проектов.' },
  { title: 'Maintenance', description: 'Плановое обслуживание и технические окна.' },
  { title: 'Hosts', description: 'Локальный Mac, удалённые worker-узлы, GPU-хосты, эфемерные песочницы.' },
];

/**
 * Gate I Dense Product Completion, Part C. Operations is explicitly NOT
 * Studio: Studio builds products; Operations interacts with external
 * systems/infrastructure. Uses the existing ConnectionView/
 * ExternalSessionView/ExternalActionView/HostView contracts
 * (contracts/future-projections.ts, contracts/host-resource.ts) as the
 * future data shape — no competing canonical ExternalAction source of
 * truth is introduced here; ExternalActionIntent remains the real
 * canonical concept this page's future "External Actions" section would
 * project from.
 */
export function OperationsPage() {
  return (
    <FutureDomainShell
      icon="operations"
      title="Операции"
      purpose="Контроль над внешними подключениями, браузерными сессиями и инфраструктурой — то, что происходит вне разработки продукта."
      activationNote="Появится вместе с реальным контуром Connections / ExternalSession / Host — сегодня ни один backend-проекция для этого не существует. Раздел не выдумывает подключения или сессии заранее."
      sections={SECTIONS}
    >
      <p className={styles.distinction}>
        <strong>Operations ≠ Studio.</strong> Studio — про создание и развитие продуктов. Operations — про то, как
        Workbench взаимодействует с внешним миром: браузер, внешние сервисы, инфраструктура.
      </p>
    </FutureDomainShell>
  );
}
