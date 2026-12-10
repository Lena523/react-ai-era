import styles from './card-item.module.css';

type CardItemProps = {
  itemText: string;
  itemValue: number;
};

export default function CardItem({ itemText, itemValue }: CardItemProps) {
  return (
    <div className={styles.detailItem}>
      <span className={styles.detailLabel}>{itemText}</span>
      <span className={styles.detailValue}>{itemValue} mm</span>
    </div>
  );
}
