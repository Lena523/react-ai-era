import styles from './card-item.module.css';

type CardItemProps = {
  itemText: string;
  itemValue: number;
  itemUnit: string;
};

export default function CardItem({ itemText, itemValue, itemUnit }: CardItemProps) {
  const separator = itemUnit === '%' ? '' : '\u00A0';
  return (
    <div className={styles.detailItem}>
      <span className={styles.detailLabel}>{itemText}</span>
      <div className={styles.itemsBlock}>
        <span className={styles.detailValue}>{itemValue}</span>
        <span className={styles.detailValue}>
          {separator}
          {itemUnit}
        </span>
      </div>
    </div>
  );
}
