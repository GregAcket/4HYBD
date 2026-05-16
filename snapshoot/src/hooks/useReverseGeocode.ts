import { useCallback } from "react";
import {
  formatPlace,
  openStreetMapFetch,
  type OpenStreetMapResult,
} from "@/services/openStreetMap/openStreetMap";

export interface ReverseGeocodeResult {
  location: string;
  city: string;
  country: string;
}

const useReverseGeocode = () => {
  const reverseGeocode = useCallback(
    async (lat: number, lng: number): Promise<ReverseGeocodeResult> => {
      const data = await openStreetMapFetch<OpenStreetMapResult>(
        "reverse",
        { lat: String(lat), lon: String(lng) },
        "fr",
      );
      if (!data) throw new Error("Nominatim request failed");
      const { city, country, label } = formatPlace(
        data.address,
        data.display_name,
      );
      return { location: label, city, country };
    },
    [],
  );

  return { reverseGeocode };
};

export default useReverseGeocode;
