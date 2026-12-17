import type { SavedLocation, ActionType } from '../../types';
import LocationItem from './location-item/location-item';
import styles from './locations-dropdown.module.css';

type LocationsDropDownProps = {
  locations: SavedLocation[];
  dispatch: (action: ActionType) => void;
};

export default function LocationsDropDown({ locations, dispatch }: LocationsDropDownProps) {
  return (
    <div className={styles.container}>
      {locations &&
        locations.map((location) => {
          return <LocationItem key={location.id} location={location} dispatch={dispatch} />;
        })}
    </div>
  );
}
