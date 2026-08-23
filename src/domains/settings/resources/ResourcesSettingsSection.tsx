import type { HostKind, HostView } from '../../../contracts/host-resource';
import styles from './ResourcesSettingsSection.module.css';

const HOST_KIND_LABEL: Record<HostKind, string> = {
  'local-mac': 'Local Mac',
  'remote-worker': 'Remote Worker',
  'gpu-host': 'GPU Host',
  'ephemeral-sandbox': 'Ephemeral Sandbox',
};

const METRIC_LABEL = { cpu: 'CPU', memory: 'Unified Memory', disk: 'Disk', thermal: 'Thermal' } as const;

/**
 * Gate I Dense Product Completion, Part Y/Z. No backend resource/host
 * metrics endpoint exists (confirmed by a targeted read-only grep of the
 * main repo's `backend/src/api/` this pass — no `psutil`/cpu/memory/
 * thermal/resource/host/metrics/system route anywhere). This renders the
 * real 4-host-kind architecture with every metric honestly unavailable —
 * never a browser-derived approximation (`navigator.hardwareConcurrency`/
 * `deviceMemory` were deliberately NOT used: they're real browser facts,
 * but coarse/inconsistent enough that showing them here would misrepresent
 * them as real host telemetry). Apple Silicon uses Unified Memory
 * terminology — RAM/VRAM are never falsely split.
 */
const HOSTS: readonly HostView[] = [
  { id: 'this-mac', kind: 'local-mac', label: 'Этот Mac', unavailableFields: ['cpu', 'memory', 'disk', 'thermal', 'processes', 'runtimesActive', 'modelsActive'] },
  { id: 'remote-worker', kind: 'remote-worker', label: 'Remote Worker', unavailableFields: ['cpu', 'memory', 'disk', 'thermal', 'processes', 'runtimesActive', 'modelsActive'] },
  { id: 'gpu-host', kind: 'gpu-host', label: 'GPU Host', unavailableFields: ['cpu', 'memory', 'disk', 'thermal', 'processes', 'runtimesActive', 'modelsActive'] },
  { id: 'ephemeral-sandbox', kind: 'ephemeral-sandbox', label: 'Ephemeral Sandbox', unavailableFields: ['cpu', 'memory', 'disk', 'thermal', 'processes', 'runtimesActive', 'modelsActive'] },
];

export function ResourcesSettingsSection() {
  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Resources</h1>
      <p className={styles.note}>
        Метрики хостов недоступны — в backend нет проекции CPU/памяти/диска/термики. Раздел показывает реальную
        архитектуру хостов, а не выдуманные значения.
      </p>

      <div className={styles.list}>
        {HOSTS.map((host) => (
          <div key={host.id} className={styles.card}>
            <div className={styles.cardHeader}>
              <h2 className={styles.hostLabel}>{host.label}</h2>
              <span className={styles.hostKind}>{HOST_KIND_LABEL[host.kind]}</span>
            </div>
            <dl className={styles.metrics}>
              {(Object.keys(METRIC_LABEL) as (keyof typeof METRIC_LABEL)[]).map((metric) => (
                <div key={metric} className={styles.metricRow}>
                  <dt>{METRIC_LABEL[metric]}</dt>
                  <dd className={styles.unavailable}>Недоступно</dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
      </div>
    </div>
  );
}
