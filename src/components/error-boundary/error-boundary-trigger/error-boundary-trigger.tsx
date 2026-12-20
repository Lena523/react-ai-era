import { useState } from 'react';
import styles from './error-boundary-trigger.module.css';

export default function ErrorTrigger() {
  const [hasTriggered, setHasTriggered] = useState(false);

  if (hasTriggered) {
    throw new Error('Test render error triggered by button');
  }

  return (
    <button className={styles.trigger} type="button" onClick={() => setHasTriggered(true)}>
      Test Error Boundary
    </button>
  );
}
