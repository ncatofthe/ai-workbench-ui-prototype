import { useId, useRef, useState } from 'react';
import { Button } from '../../../components/ui/Button';
import type { ProjectIntakeDraft } from '../../../view-models/ProjectIntake';
import styles from './IntakeAttachments.module.css';

export interface IntakeAttachmentsProps {
  draft: ProjectIntakeDraft;
  updateDraft: (patch: Partial<ProjectIntakeDraft>) => void;
}

type Panel = 'link' | 'repository' | null;

/**
 * Purely local, visual draft mechanics — no real upload, no repository
 * clone. Files contribute only their name as attachment metadata; a
 * repository reference is just a string the owner typed.
 */
export function IntakeAttachments({ draft, updateDraft }: IntakeAttachmentsProps) {
  const [panel, setPanel] = useState<Panel>(null);
  const [linkValue, setLinkValue] = useState('');
  const [linkError, setLinkError] = useState<string | null>(null);
  const [repoValue, setRepoValue] = useState(draft.repositoryRef ?? '');
  const [repoError, setRepoError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const linkFieldId = useId();
  const repoFieldId = useId();

  function handleFilesSelected(fileList: FileList | null) {
    if (!fileList || fileList.length === 0) return;
    const added = Array.from(fileList).map((file) => ({
      id: crypto.randomUUID(),
      kind: 'file' as const,
      label: file.name,
    }));
    updateDraft({ attachments: [...draft.attachments, ...added] });
    if (fileInputRef.current) fileInputRef.current.value = '';
  }

  function confirmLink() {
    const value = linkValue.trim();
    if (!value) {
      setLinkError('Введите ссылку.');
      return;
    }
    updateDraft({
      attachments: [...draft.attachments, { id: crypto.randomUUID(), kind: 'link', label: value }],
    });
    setLinkValue('');
    setLinkError(null);
    setPanel(null);
  }

  function confirmRepository() {
    const value = repoValue.trim();
    if (!value) {
      setRepoError('Укажите путь или ссылку на репозиторий.');
      return;
    }
    updateDraft({ sourceType: 'existing_repository', repositoryRef: value });
    setRepoError(null);
    setPanel(null);
  }

  function clearRepository() {
    setRepoValue('');
    updateDraft({ sourceType: 'new', repositoryRef: undefined });
  }

  function removeAttachment(id: string) {
    updateDraft({ attachments: draft.attachments.filter((a) => a.id !== id) });
  }

  return (
    <div>
      <div className={styles.actions}>
        <Button type="button" variant="secondary" onClick={() => fileInputRef.current?.click()}>
          + Файлы
        </Button>
        <input
          ref={fileInputRef}
          type="file"
          multiple
          className="visually-hidden"
          aria-label="Прикрепить файлы"
          onChange={(event) => handleFilesSelected(event.target.files)}
        />

        <Button
          type="button"
          variant="secondary"
          aria-expanded={panel === 'link'}
          onClick={() => setPanel(panel === 'link' ? null : 'link')}
        >
          🔗 Ссылка
        </Button>

        <Button
          type="button"
          variant="secondary"
          aria-expanded={panel === 'repository'}
          onClick={() => setPanel(panel === 'repository' ? null : 'repository')}
        >
          Существующий репозиторий
        </Button>
      </div>

      {panel === 'link' && (
        <div className={styles.panel}>
          <div className={styles.panelField}>
            <label className="visually-hidden" htmlFor={linkFieldId}>
              Ссылка на референс
            </label>
            <input
              id={linkFieldId}
              type="url"
              className={styles.input}
              placeholder="https://…"
              value={linkValue}
              aria-invalid={linkError ? true : undefined}
              aria-describedby={linkError ? `${linkFieldId}-error` : undefined}
              onChange={(event) => {
                setLinkValue(event.target.value);
                if (linkError) setLinkError(null);
              }}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  event.preventDefault();
                  confirmLink();
                }
              }}
            />
            {linkError && (
              <span id={`${linkFieldId}-error`} className={styles.fieldError}>
                {linkError}
              </span>
            )}
          </div>
          <Button type="button" variant="primary" onClick={confirmLink}>
            Добавить
          </Button>
        </div>
      )}

      {panel === 'repository' && (
        <div className={styles.panel}>
          <div className={styles.panelField}>
            <label className="visually-hidden" htmlFor={repoFieldId}>
              Путь или ссылка на репозиторий
            </label>
            <input
              id={repoFieldId}
              type="text"
              className={styles.input}
              placeholder="/path/to/repo или git@…"
              value={repoValue}
              aria-invalid={repoError ? true : undefined}
              aria-describedby={repoError ? `${repoFieldId}-error` : undefined}
              onChange={(event) => {
                setRepoValue(event.target.value);
                if (repoError) setRepoError(null);
              }}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  event.preventDefault();
                  confirmRepository();
                }
              }}
            />
            {repoError && (
              <span id={`${repoFieldId}-error`} className={styles.fieldError}>
                {repoError}
              </span>
            )}
          </div>
          <Button type="button" variant="primary" onClick={confirmRepository}>
            Сохранить
          </Button>
        </div>
      )}

      {(draft.attachments.length > 0 || draft.sourceType === 'existing_repository') && (
        <ul className={styles.chips} aria-label="Прикреплённые материалы">
          {draft.sourceType === 'existing_repository' && draft.repositoryRef && (
            <li className={styles.chip}>
              Репозиторий: {draft.repositoryRef}
              <button
                type="button"
                className={styles.chipRemove}
                aria-label="Убрать репозиторий"
                onClick={clearRepository}
              >
                ×
              </button>
            </li>
          )}
          {draft.attachments.map((attachment) => (
            <li key={attachment.id} className={styles.chip}>
              {attachment.kind === 'link' ? '🔗 ' : ''}
              {attachment.label}
              <button
                type="button"
                className={styles.chipRemove}
                aria-label={`Удалить ${attachment.label}`}
                onClick={() => removeAttachment(attachment.id)}
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
