import { useEffect, useRef } from "react";

interface Position {
  latitude: number;
  longitude: number;
}

const useGeolocation = (onLocate: (position: Position) => void): void => {
  const hasRequested = useRef(false);

  useEffect(() => {
    if (hasRequested.current || !navigator.geolocation) return;
    hasRequested.current = true;
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => onLocate({ latitude: coords.latitude, longitude: coords.longitude }),
      () => {},
    );
  }, [onLocate]);
};

export default useGeolocation;
