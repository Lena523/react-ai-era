import type { SavedLocation, ActionType, UnitValues, WeatherCardData } from '@app-types';
import LocationItem from './location-item/location-item';
import styles from './locations-dropdown.module.css';
import type { Translation } from '@/translations';

type LocationsDropDownProps = {
  locations: SavedLocation[];
  units: UnitValues;
  t: Translation;
  onRefetchSuccess?: (card: WeatherCardData) => void;
  dispatch: (action: ActionType) => void;
};

export default function LocationsDropDown({
  locations,
  units,
  t,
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
              t={t}
              dispatch={dispatch}
              onRefetchSuccess={onRefetchSuccess}
            />
          );
        })}
    </div>
  );
}
