import styles from "./OutputDisplay.module.css";

interface OutputDisplayProps {
  result: string;
  loading: boolean;
}

export default function OutputDisplay({ result, loading }: OutputDisplayProps) {
  if (loading) {
    return (
      <div className={styles.loading}>
        <div className={styles.loadingContent}>
          <div className={styles.loadingSpinner}></div>
          <span className={styles.loadingText}>Generating your explanation...</span>
        </div>
      </div>
    );
  }

  if (!result) {
    return (
      <div className={styles.empty}>
        <div className={styles.emptyIcon}>💡</div>
        <p className={styles.emptyTitle}>Select a term and category above to get started</p>
        <p className={styles.emptySubtitle}>Your AI-powered explanation will appear here</p>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h3 className={styles.headerTitle}>
          <span className={styles.headerIcon}>📖</span>
          Your Explanation
        </h3>
      </div>

      <div className={styles.content}>
        <div className={styles.textContent}>
          <p className={styles.resultText}>{result}</p>
        </div>
      </div>
    </div>
  );
}
