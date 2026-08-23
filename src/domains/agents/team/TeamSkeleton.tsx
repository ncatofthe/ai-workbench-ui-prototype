import styles from './TeamPage.module.css';

export function TeamSkeleton() {
  return (
    <div className={styles.list} aria-hidden="true">
      <div className={styles.rowHead} role="row">
        <span role="columnheader">Роль</span>
        <span role="columnheader">Статус</span>
        <span role="columnheader">Проект / WorkItem</span>
        <span role="columnheader">Runtime · Provider · Model</span>
        <span role="columnheader">Активность</span>
      </div>
      {[0, 1, 2, 3].map((index) => (
        <div key={index} className={styles.skeletonRow} />
      ))}
    </div>
  );
}
