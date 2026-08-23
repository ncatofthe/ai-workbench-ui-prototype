import { FutureDomainShell } from '../../../components/ui/FutureDomainShell';
import { PipelineStepper } from '../../../components/ui/PipelineStepper';
import styles from './OrdersPage.module.css';

const CHANGE_FLOW_STEPS = ['ЗАПРОС КЛИЕНТА', 'АНАЛИЗ ТРЕБОВАНИЯ', 'BUG / УТОЧНЕНИЕ / РАСШИРЕНИЕ', 'CHANGE ORDER', 'РЕШЕНИЕ', 'ОБНОВЛЕНИЕ SCOPE', 'ЗАТРОНУТЫЕ WORKITEMS'];

const SECTIONS = [
  { title: 'Клиент', description: 'Заказ всегда привязан к клиенту.' },
  { title: 'Базовый scope', description: 'Зафиксированный на момент согласования объём работ.' },
  { title: 'Цена', description: 'Согласованная стоимость заказа.' },
  { title: 'Оценка себестоимости', description: 'Внутренняя оценка затрат — никогда не показывается клиенту.' },
  { title: 'Предоплата', description: 'Резервируется до поставки/приёмки — см. «Финансы».' },
  { title: 'Вехи', description: 'Контрольные точки поставки.' },
  { title: 'Поставка', description: 'Финальная передача результата клиенту.' },
  { title: 'Change Orders', description: 'Изменения объёма после старта — см. схему выше.' },
];

/**
 * Gate I Dense Product Completion, Part F. Orders are commercial objects
 * ABOVE StudioProject, not a second execution system: a WON order becomes
 * a normal StudioProject, and scope changes flow through the change-order
 * pipeline back down into affected WorkItems — never a duplicate
 * execution/tracking model of its own.
 */
export function OrdersPage() {
  return (
    <FutureDomainShell
      icon="orders"
      title="Заказы"
      purpose="Коммерческий объект над Studio-проектом: клиент, scope, цена, вехи и поставка."
      activationNote="Коммерческая authority для заказов ещё не существует. Раздел не создаёт заказы заранее."
      sections={SECTIONS}
      pipeline={<PipelineStepper steps={CHANGE_FLOW_STEPS} />}
    >
      <p className={styles.principle}>
        WON заказ становится обычным Studio-проектом — Orders не заводит вторую систему исполнения.
      </p>
    </FutureDomainShell>
  );
}
