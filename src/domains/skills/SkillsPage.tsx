import { useState } from 'react';
import { Tabs } from '../../components/ui/Tabs';
import { UnavailableNotice } from '../../components/ui/UnavailableNotice';
import { PipelineStepper } from '../../components/ui/PipelineStepper';
import styles from './SkillsPage.module.css';

const EVALUATION_PIPELINE = ['PROVENANCE', 'LICENSE', 'PERMISSIONS', 'DEPENDENCIES', 'NETWORK', 'SCRIPTS', 'SECURITY', 'SANDBOX', 'CERTIFICATION', 'ENABLE'];
const ADD_SOURCES = ['MCP', 'GitHub', 'Local', 'Package'];

const CATEGORIES = [
  {
    id: 'factory',
    label: 'Factory',
    description: 'Навыки, которые поставляются вместе с Workbench.',
  },
  {
    id: 'installed',
    label: 'Installed',
    description: 'Навыки, установленные в этом рабочем пространстве.',
  },
  {
    id: 'project',
    label: 'Project',
    description: 'Навыки, привязанные к конкретному проекту.',
  },
  {
    id: 'external',
    label: 'External',
    description: 'Навыки из внешних источников — до проверки происхождения и разрешений.',
  },
  {
    id: 'quarantined',
    label: 'Quarantined',
    description: 'Навыки, не прошедшие проверку безопасности или разрешений.',
  },
] as const;

/**
 * Gate I Core Product Screens, Part J/K. A real capability registry
 * (`SkillView`/`SkillPermissionView`/`SkillCompatibilityView` —
 * contracts/future-projections.ts) doesn't exist in this frontend yet —
 * zero fixtures anywhere. Every category is therefore an honest
 * unavailable state, never a populated fake list — the tab structure
 * itself is the real, current-slice deliverable (Discover → provenance →
 * permission review → security scan → sandbox test → certification →
 * enable stays a documented future flow, not something faked here).
 */
export function SkillsPage() {
  const [activeId, setActiveId] = useState<(typeof CATEGORIES)[number]['id']>('factory');
  const active = CATEGORIES.find((category) => category.id === activeId) ?? CATEGORIES[0];

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Навыки</h1>

      <section className={styles.pipelinePreview}>
        <h2 className={styles.pipelineTitle}>Будущая проверка перед включением</h2>
        <PipelineStepper steps={EVALUATION_PIPELINE} />
        <p className={styles.pipelineNote}>Источники добавления: {ADD_SOURCES.join(' · ')} — появятся вместе с реальным capability registry.</p>
      </section>

      <Tabs
        tabs={CATEGORIES}
        activeId={activeId}
        onSelect={(id) => setActiveId(id as (typeof CATEGORIES)[number]['id'])}
        label="Категории навыков"
        idPrefix="skills"
      />

      <div role="tabpanel" id={`skills-panel-${active.id}`} aria-labelledby={`skills-tab-${active.id}`}>
        <UnavailableNotice
          title={`${active.label}: каталог пока пуст`}
          description={active.description + ' В текущем прототипе нет источника данных для навыков — раздел не выдумывает записи, чтобы выглядеть заполненным.'}
          futureFields={['Версия', 'Источник', 'Здоровье', 'Разрешения', 'Сеть', 'Область файловой системы', 'Требуемые credentials', 'Совместимые runtime', 'Доверие / происхождение']}
        />
      </div>
    </div>
  );
}
