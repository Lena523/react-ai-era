import type { SavedLocation, ActionType, UnitValues } from '../../types';
import LocationItem from './location-item/location-item';
import styles from './locations-dropdown.module.css';

type LocationsDropDownProps = {
  locations: SavedLocation[];
  units: UnitValues;
  dispatch: (action: ActionType) => void;
};

export default function LocationsDropDown({ locations, units, dispatch }: LocationsDropDownProps) {
  return (
    <div className={styles.container}>
      {locations &&
        locations.map((location) => {
          return (
            <LocationItem key={location.id} location={location} units={units} dispatch={dispatch} />
          );
        })}
    </div>
  );
}
