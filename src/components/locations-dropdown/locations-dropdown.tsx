import type { SavedLocation, ActionType, UnitValues, WeatherCardData } from '@app-types';
import LocationItem from './location-item/location-item';
import styles from './locations-dropdown.module.css';
import type { Lang, Translation } from '@/translations';

type LocationsDropDownProps = {
  locations: SavedLocation[];
  units: UnitValues;
  t: Translation;
  lang: Lang;
  onRefetchSuccess?: (card: WeatherCardData) => void;
  dispatch: (action: ActionType) => void;
};

export default function LocationsDropDown({
  locations,
  units,
  t,
  lang,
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
              lang={lang}
              dispatch={dispatch}
              onRefetchSuccess={onRefetchSuccess}
            />
          );
        })}
    </div>
  );
}
