import LocationItem from './location-item/location-item';
import styles from './locations-dropdown.module.css';

export default function LocationsDropDown() {
  return (
    <div className={styles.container}>
      <LocationItem />
      <LocationItem />
      <LocationItem />
      <LocationItem />
      <LocationItem />
    </div>
  );
}
