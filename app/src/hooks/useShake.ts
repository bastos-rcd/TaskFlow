import { Accelerometer } from "expo-sensors";
import { useEffect, useRef } from "react";

const DEBOUNCE_MS = 1000;

export function useShake(onShake: () => void, threshold = 1.8) {
  const lastShake = useRef(0);

  useEffect(() => {
    Accelerometer.setUpdateInterval(50);

    const subscription = Accelerometer.addListener(({ x, y, z }) => {
      const magnitude = Math.sqrt(x * x + y * y + z * z);
      if (
        magnitude > threshold &&
        Date.now() - lastShake.current > DEBOUNCE_MS
      ) {
        lastShake.current = Date.now();
        onShake();
      }
    });

    return () => subscription.remove();
  }, [onShake, threshold]);
}
