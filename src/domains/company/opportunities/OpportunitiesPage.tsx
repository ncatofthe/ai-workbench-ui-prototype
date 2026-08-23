import { FutureDomainShell } from '../../../components/ui/FutureDomainShell';
import { PipelineStepper } from '../../../components/ui/PipelineStepper';

const FUNNEL_STEPS = ['DISCOVERED', 'QUALIFYING', 'ANALYZED', 'ESTIMATED', 'PROPOSAL READY', 'NEGOTIATION', 'WON', 'PROJECT CREATED'];

const SECTIONS = [
  { title: 'Воронка', description: 'Стадии от обнаружения возможности до создания проекта — см. схему выше.' },
  { title: 'Источники', description: 'Будущие источники лидов: Kwork, Upwork, Telegram, сайт, email, ручной ввод, outbound, другие маркетплейсы.' },
  { title: 'Квалификация', description: 'Критерии соответствия и решение продолжать/отклонить — без числовых "fit"-оценок, которых сегодня не существует.' },
  { title: 'Оценка', description: 'Черновая оценка объёма и стоимости — только после реального Commercial Operations backend.' },
];

/**
 * Gate I Dense Product Completion, Part D. No fit percentages, no
 * expected-margin numbers, no fabricated opportunities — the Commercial
 * Operations backend this domain depends on does not exist yet.
 */
export function OpportunitiesPage() {
  return (
    <FutureDomainShell
      icon="opportunities"
      title="Возможности"
      purpose="Воронка коммерческих возможностей — от первого сигнала до превращения в реальный проект."
      activationNote="Commercial Operations backend не активен. Раздел не показывает выдуманные возможности, оценки соответствия или ожидаемую маржу — этих данных сегодня не существует."
      sections={SECTIONS}
      pipeline={<PipelineStepper steps={FUNNEL_STEPS} branch="REJECTED" />}
    />
  );
}
