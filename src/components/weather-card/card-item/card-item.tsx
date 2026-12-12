import styles from './card-item.module.css';

type CardItemProps = {
  itemText: string;
  itemValue: number;
  itemUnit: string;
};

export default function CardItem({ itemText, itemValue, itemUnit }: CardItemProps) {
  return (
    <div className={styles.detailItem}>
      <span className={styles.detailLabel}>{itemText}</span>
      <div className={styles.itemsBlock}>
        <span className={styles.detailValue}>{itemValue}</span>
        <span className={styles.detailValue}>{itemUnit}</span>
      </div>
    </div>
  );
}
