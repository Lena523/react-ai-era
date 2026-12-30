import { useState } from 'react';
import type { Translation } from '@/translations';
import styles from './error-boundary-trigger.module.css';

type ErrorTriggerProps = {
  t: Translation;
};

export default function ErrorTrigger({ t }: ErrorTriggerProps) {
  const [hasTriggered, setHasTriggered] = useState(false);

  if (hasTriggered) {
    throw new Error('Test render error triggered by button');
  }

  return (
    <button className={styles.trigger} type="button" onClick={() => setHasTriggered(true)}>
      {t.testErrorBoundary}
    </button>
  );
}
