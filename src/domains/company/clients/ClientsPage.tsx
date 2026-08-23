import { FutureDomainShell } from '../../../components/ui/FutureDomainShell';
import styles from './ClientsPage.module.css';

const SECTIONS = [
  { title: 'Контакты', description: 'Люди и роли на стороне клиента.' },
  { title: 'Проекты', description: 'Studio-проекты, связанные с клиентом.' },
  { title: 'Заказы', description: 'Коммерческие заказы клиента — см. «Заказы».' },
  { title: 'Коммуникация', description: 'История переписки и решений с клиентом.' },
  { title: 'История scope', description: 'Изменения объёма работ во времени.' },
  { title: 'Счета', description: 'Выставленные счета по заказам клиента.' },
  { title: 'Платежи', description: 'История платежей — привязана к будущему Finance Plane.' },
  { title: 'Credentials / внешние аккаунты', description: 'Доступы, предоставленные клиентом, со scoped-хранением.' },
  { title: 'Поставки', description: 'История передачи результатов клиенту.' },
  { title: 'Поддержка', description: 'Обращения клиента после поставки.' },
  { title: 'Прибыльность', description: 'Экономика работы с клиентом — только на основе реальных данных, без выдуманных чисел.' },
];

/**
 * Gate I Dense Product Completion, Part E. No fabricated client records.
 * The product principle this page documents rather than implements:
 * client brand/audience/requirements override owner taste for client
 * work — a policy statement, not a UI control.
 */
export function ClientsPage() {
  return (
    <FutureDomainShell
      icon="clients"
      title="Клиенты"
      purpose="Единая карточка клиента: контакты, проекты, заказы, коммуникация, платежи и история поставок."
      activationNote="Client-домен backend не существует. Раздел не создаёт клиентские записи заранее."
      sections={SECTIONS}
    >
      <p className={styles.principle}>
        Для клиентской работы бренд, аудитория и требования клиента имеют приоритет над собственным вкусом
        владельца — это правило будущей продуктовой политики, а не переключатель интерфейса.
      </p>
    </FutureDomainShell>
  );
}
