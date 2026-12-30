import type { SavedLocation, ActionType, UnitValues, WeatherCardData } from '@app-types';
import LocationItem from './location-item/location-item';
import styles from './locations-dropdown.module.css';

type LocationsDropDownProps = {
  locations: SavedLocation[];
  units: UnitValues;
  onRefetchSuccess?: (card: WeatherCardData) => void;
  dispatch: (action: ActionType) => void;
};

export default function LocationsDropDown({
  locations,
  units,
  dispatch,
  onRefetchSuccess,
}: LocationsDropDownProps) {
  return (
    <div className={styles.container}>
      {locations &&
        locations.map((location) => {
          return (
            <LocationItem
              key={location.id}
              location={location}
              units={units}
              dispatch={dispatch}
              onRefetchSuccess={onRefetchSuccess}
            />
          );
        })}
    </div>
  );
}
