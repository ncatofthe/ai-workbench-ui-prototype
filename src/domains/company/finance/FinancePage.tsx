import { FutureDomainShell } from '../../../components/ui/FutureDomainShell';
import { PipelineStepper } from '../../../components/ui/PipelineStepper';
import styles from './FinancePage.module.css';

const PAYMENT_LIFECYCLE = ['DRAFT', 'VALIDATED', 'APPROVAL', 'READY', 'EXECUTING', 'CONFIRMATION', 'RECONCILED'];

const SECTIONS = [
  { title: 'Overview', description: 'Сводка по всем разделам ниже — только когда каждый из них реален.' },
  { title: 'Cash', description: 'Текущие денежные остатки по счетам.' },
  { title: 'Receivables', description: 'Ожидаемые поступления от клиентов.' },
  { title: 'Payables', description: 'Обязательства к оплате.' },
  { title: 'Projects', description: 'Финансовый срез по проектам — себестоимость, а не оценки.' },
  { title: 'Subscriptions', description: 'Регулярные платежи за инфраструктуру и сервисы.' },
  { title: 'Transactions', description: 'Полная история движений средств.' },
  { title: 'Reserves', description: 'Клиентские предоплаты (зарезервированы до поставки) и операционный резерв.' },
  { title: 'Forecast', description: 'Прогноз денежного потока — только на реальных данных.' },
  { title: 'Owner', description: 'То, что владелец реально может вывести — отдельно от баланса счёта.' },
  { title: 'Audit', description: 'Полная прослеживаемость каждого финансового решения.' },
];

/**
 * Gate I Dense Product Completion, Part G/H. The Finance Plane does not
 * exist — no fake numbers, no clickable "Pay" action. Payment lifecycle
 * below is descriptive architecture only: execution belongs to a future
 * Financial intent → policy → approval → adapter → evidence/reconciliation
 * chain. The Browser Operator never decides whether a payment is allowed.
 */
export function FinancePage() {
  return (
    <FutureDomainShell
      icon="finance"
      title="Финансы"
      purpose="Единый финансовый контур: касса, дебиторка, кредиторка, резервы клиентских предоплат и прогноз."
      activationNote="Finance Plane не подключён. Ни одно число на этой странице не является реальным — раздел показывает только структуру."
      sections={SECTIONS}
    >
      <div className={styles.statusBlock}>
        <span className={styles.statusBadge}>Finance Plane · NOT ENABLED</span>
        <p className={styles.principle}>
          Баланс счёта в банке — это не то же самое, что деньги, которые владелец может вывести. Клиентские
          предоплаты остаются <strong>зарезервированными</strong> до поставки и приёмки проекта; операционный
          резерв и обязательства вычитаются до того, как остаток становится доступен владельцу.
        </p>
      </div>

      <section className={styles.pipelinePreview}>
        <h2 className={styles.pipelineTitle}>Будущий жизненный цикл платежа</h2>
        <PipelineStepper steps={PAYMENT_LIFECYCLE} />
        <p className={styles.pipelineNote}>
          Это описание архитектуры, а не рабочая функция — здесь нет кнопки «Оплатить». Исполнение платежа
          относится к цепочке Financial intent → policy → approval → adapter → evidence/reconciliation.
        </p>
      </section>
    </FutureDomainShell>
  );
}
