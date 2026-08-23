import { useState } from 'react';
import { Tabs } from '../../components/ui/Tabs';
import { UnavailableNotice } from '../../components/ui/UnavailableNotice';
import { FlightRecorderTable } from '../../components/FlightRecorderTable';
import styles from './JournalPage.module.css';

const TABS = [
  { id: 'activity', label: 'Activity' },
  { id: 'service-journal', label: 'Service Journal' },
  { id: 'flight-recorder', label: 'Flight Recorder' },
  { id: 'diagnostics', label: 'Diagnostics' },
] as const;

type JournalTabId = (typeof TABS)[number]['id'];

/**
 * Gate I Core Product Screens, Part L/M. Journal is a read-only
 * projection/diagnostic surface, never an authority — and its 4 tabs stay
 * genuinely distinct (never collapsed into one table): Activity is the
 * owner-friendly normalized story, Service Journal is technical
 * chronological system activity, Flight Recorder is the deep execution/
 * tool/runtime trace (shares its columnar shell with Studio's
 * FlightRecorderBand via components/FlightRecorderTable.tsx — the SAME
 * honest-empty state, not a duplicate), Diagnostics is health/failure
 * bundles. No Gate G projection is wired yet, so every tab is honestly
 * empty — never a synthetic log invented to look populated.
 */
export function JournalPage() {
  const [activeId, setActiveId] = useState<JournalTabId>('activity');

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Журнал</h1>

      <Tabs tabs={TABS} activeId={activeId} onSelect={(id) => setActiveId(id as JournalTabId)} label="Разделы журнала" idPrefix="journal" />

      <div role="tabpanel" id={`journal-panel-${activeId}`} aria-labelledby={`journal-tab-${activeId}`}>
        {activeId === 'activity' && (
          <UnavailableNotice
            title="Activity пока недоступна"
            description="Нормализованная, понятная владельцу история проекта появится вместе с Gate G / StudioEvent projection — этот раздел не собирает её из разрозненных данных, чтобы не исказить факты."
          />
        )}
        {activeId === 'service-journal' && (
          <UnavailableNotice
            title="Service Journal пока недоступен"
            description="Техническая хронологическая лента системной активности появится вместе с Gate G. Service Journal — не то же самое, что Activity: здесь будут технические события, а не история для владельца."
          />
        )}
        {activeId === 'flight-recorder' && (
          <FlightRecorderTable message="Журнал появится после подключения Service Journal / StudioEvent projection (Gate G). Та же таблица, что и в Studio — это одна и та же честная пустая проекция, а не второй источник данных." />
        )}
        {activeId === 'diagnostics' && (
          <UnavailableNotice
            title="Diagnostics пока недоступны"
            description="Пакеты состояния и сбоев (health/failure bundles) появятся, когда будет реальный источник диагностики. Раздел не создаёт event sourcing и не становится источником истины — это только диагностическая проекция."
          />
        )}
      </div>
    </div>
  );
}
