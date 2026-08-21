import type { ReactNode } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { Button } from '../../../components/ui/Button';
import { DevBadge } from '../../../components/ui/DevBadge';
import { useNewProjectFlow } from './flow-context';
import { OwnerQuestionCard } from './OwnerQuestionCard';
import styles from './BriefReviewStep.module.css';

export function BriefReviewStep() {
  const navigate = useNavigate();
  const { analysis, answers, setAnswer, allRequiredQuestionsResolved } = useNewProjectFlow();

  if (!analysis) {
    return <Navigate to="/projects/new" replace />;
  }

  const { brief, questions } = analysis;

  return (
    <div className={styles.step}>
      <div className={styles.header}>
        <div>
          <span className={styles.eyebrow}>
            Project brief
            <DevBadge />
          </span>
          <h1 className={styles.title}>Проверьте бриф</h1>
        </div>
        <Button variant="secondary" onClick={() => navigate('/projects/new')}>
          Изменить ввод
        </Button>
      </div>

      <div className={styles.document}>
        <Section label="Цель">
          <p className={styles.objective}>{brief.objective}</p>
        </Section>

        <Section label="Продукт">
          <p className={styles.productSummary}>{brief.productSummary}</p>
        </Section>

        <BulletSection label="Пользователи" items={brief.users} />
        <BulletSection label="Основные требования" items={brief.requirements} />
        <BulletSection label="Constraints" items={brief.constraints} />
        <BulletSection label="References" items={brief.references} />
        <BulletSection label="Assumptions" items={brief.assumptions} />
      </div>

      {questions.length > 0 && (
        <div>
          <span className={styles.sectionLabel}>Needs decision</span>
          <div className={styles.questions}>
            {questions.map((question) => (
              <OwnerQuestionCard
                key={question.id}
                question={question}
                answer={answers[question.id]}
                onAnswer={(answer) => setAnswer(question.id, answer)}
              />
            ))}
          </div>
        </div>
      )}

      <div className={styles.footer}>
        {!allRequiredQuestionsResolved && (
          <span className={styles.footerHint}>Ответьте на обязательные вопросы, чтобы продолжить</span>
        )}
        <span className={styles.spacer} />
        <Button
          variant="primary"
          disabled={!allRequiredQuestionsResolved}
          aria-disabled={!allRequiredQuestionsResolved}
          onClick={() => navigate('/projects/new/preflight')}
        >
          Продолжить к проверке среды →
        </Button>
      </div>
    </div>
  );
}

function Section({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className={styles.section}>
      <span className={styles.sectionLabel}>{label}</span>
      {children}
    </div>
  );
}

function BulletSection({ label, items }: { label: string; items: readonly string[] }) {
  return (
    <div className={styles.section}>
      <span className={styles.sectionLabel}>{label}</span>
      {items.length > 0 ? (
        <ul className={styles.list}>
          {items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      ) : (
        <span className={styles.empty}>Недоступно</span>
      )}
    </div>
  );
}
