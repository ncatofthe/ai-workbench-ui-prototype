import { FutureDomainShell } from '../../components/ui/FutureDomainShell';
import { PipelineStepper } from '../../components/ui/PipelineStepper';
import styles from './TechnologiesPage.module.css';

const EVALUATION_PIPELINE = ['DISCOVER', 'SANDBOX', 'SECURITY', 'BENCHMARK', 'COMPATIBILITY', 'INDEPENDENT REVIEW', 'CANARY'];

const SECTIONS = [
  { title: 'Discoveries', description: 'Найденные кандидаты — новые runtime, модели, навыки, фреймворки.' },
  { title: 'Models', description: 'Оценка новых моделей относительно уже используемых.' },
  { title: 'Runtimes', description: 'Оценка новых runtime — см. также «Агенты → Runtimes» для уже подключённых.' },
  { title: 'Skills', description: 'Оценка новых навыков — см. также «Навыки».' },
  { title: 'Frameworks', description: 'Технологии и библиотеки, рассматриваемые для самого Workbench.' },
  { title: 'Updates', description: 'Доступные обновления уже принятых технологий.' },
  { title: 'Evaluations', description: 'Результаты прохождения пайплайна оценки — см. схему выше.' },
  { title: 'Canaries', description: 'Ограниченное пробное использование перед полным принятием.' },
  { title: 'Adoptions', description: 'Технологии, прошедшие полный цикл и принятые в работу.' },
];

/**
 * Gate I Dense Product Completion, Part I. No fabricated discoveries, no
 * pretending Workbench self-updates today — self-improvement execution,
 * once real, runs through normal Studio projects like any other work,
 * never a hidden background process.
 */
export function TechnologiesPage() {
  return (
    <FutureDomainShell
      icon="technologies"
      title="Технологии"
      purpose="Проверка новых runtime, моделей, навыков и фреймворков перед их принятием в работу."
      activationNote="Technology Intelligence pipeline не подключён — раздел не показывает выдуманные находки."
      sections={SECTIONS}
      pipeline={<PipelineStepper steps={EVALUATION_PIPELINE} branch="ADOPT / REJECT / QUARANTINE" />}
    >
      <p className={styles.principle}>
        Самообновление Workbench сегодня не выполняется. Когда оно появится, оно будет исполняться как обычный
        Studio-проект — не как скрытый фоновый процесс.
      </p>
    </FutureDomainShell>
  );
}
