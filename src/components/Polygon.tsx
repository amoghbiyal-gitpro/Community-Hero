import { forwardRef, useEffect, useImperativeHandle, useRef, useMemo } from "react";
import { useMap } from "@vis.gl/react-google-maps";

export interface PolygonProps extends google.maps.PolygonOptions {
  paths: google.maps.LatLngLiteral[] | google.maps.LatLngLiteral[][];
  onClick?: (e: google.maps.MapMouseEvent) => void;
  onMouseOver?: (e: google.maps.MapMouseEvent) => void;
  onMouseOut?: (e: google.maps.MapMouseEvent) => void;
}

export const Polygon = forwardRef<google.maps.Polygon | null, PolygonProps>((props, ref) => {
  const { paths, onClick, onMouseOver, onMouseOut, ...options } = props;
  const map = useMap();
  const polygonRef = useRef<google.maps.Polygon | null>(null);

  if (!polygonRef.current) {
    polygonRef.current = new google.maps.Polygon();
  }

  const polygon = polygonRef.current;

  // Sync options
  useMemo(() => {
    polygon.setOptions(options);
  }, [polygon, options]);

  // Sync paths
  useEffect(() => {
    polygon.setPaths(paths);
  }, [polygon, paths]);

  // Sync map association
  useEffect(() => {
    if (!map) return;
    polygon.setMap(map);
    return () => {
      polygon.setMap(null);
    };
  }, [map, polygon]);

  // Sync event handlers
  useEffect(() => {
    if (!polygon) return;

    const clickListener = onClick
      ? google.maps.event.addListener(polygon, "click", onClick)
      : null;
    const overListener = onMouseOver
      ? google.maps.event.addListener(polygon, "mouseover", onMouseOver)
      : null;
    const outListener = onMouseOut
      ? google.maps.event.addListener(polygon, "mouseout", onMouseOut)
      : null;

    return () => {
      if (clickListener) clickListener.remove();
      if (overListener) overListener.remove();
      if (outListener) outListener.remove();
    };
  }, [polygon, onClick, onMouseOver, onMouseOut]);

  useImperativeHandle(ref, () => polygon, [polygon]);

  return null;
});

Polygon.displayName = "Polygon";
