// Calculate distance between two lat/lng points using Haversine formula
export function haversineDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371; // Earth's radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

// Convert coordinates into normalized SVG Path string
export function coordinatesToSvgPath(
  coords: [number, number][],
  width: number = 320,
  height: number = 200,
  padding: number = 24
): string {
  if (!coords || coords.length < 2) return '';

  let minLat = Infinity;
  let maxLat = -Infinity;
  let minLng = Infinity;
  let maxLng = -Infinity;

  for (const [lat, lng] of coords) {
    if (lat < minLat) minLat = lat;
    if (lat > maxLat) maxLat = lat;
    if (lng < minLng) minLng = lng;
    if (lng > maxLng) maxLng = lng;
  }

  const latSpan = maxLat - minLat || 0.0001;
  const lngSpan = maxLng - minLng || 0.0001;

  const drawW = width - padding * 2;
  const drawH = height - padding * 2;

  // Preserve aspect ratio
  const scale = Math.min(drawW / lngSpan, drawH / latSpan);
  const offsetX = (width - lngSpan * scale) / 2;
  const offsetY = (height - latSpan * scale) / 2;

  return coords
    .map(([lat, lng], idx) => {
      const x = offsetX + (lng - minLng) * scale;
      // Invert Y because latitude goes up (north) but SVG Y goes down
      const y = height - (offsetY + (lat - minLat) * scale);
      return `${idx === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(' ');
}

const MAX_STORED_COORDINATES = 1200;

function downsampleCoordinates(
  coords: [number, number][],
  maxPoints: number = MAX_STORED_COORDINATES
): [number, number][] {
  if (coords.length <= maxPoints) return coords;

  const sampled: [number, number][] = [];
  const step = (coords.length - 1) / (maxPoints - 1);

  for (let i = 0; i < maxPoints - 1; i++) {
    sampled.push(coords[Math.round(i * step)]);
  }
  sampled.push(coords[coords.length - 1]);
  return sampled;
}

// Parse GPX text content into structured route data
export function parseGpxString(gpxText: string): {
  coordinates: [number, number][];
  distanceKm: number;
  elevationM: number;
} {
  const parser = new DOMParser();
  const xmlDoc = parser.parseFromString(gpxText, 'text/xml');

  const trkpts = xmlDoc.getElementsByTagName('trkpt');
  const coordinates: [number, number][] = [];
  let totalDistance = 0;
  let totalEleGain = 0;
  let prevEle: number | null = null;

  for (let i = 0; i < trkpts.length; i++) {
    const pt = trkpts[i];
    const lat = parseFloat(pt.getAttribute('lat') || '0');
    const lon = parseFloat(pt.getAttribute('lon') || '0');

    if (!isNaN(lat) && !isNaN(lon)) {
      coordinates.push([lat, lon]);

      if (coordinates.length > 1) {
        const prev = coordinates[coordinates.length - 2];
        totalDistance += haversineDistance(prev[0], prev[1], lat, lon);
      }

      const eleElem = pt.getElementsByTagName('ele')[0];
      if (eleElem && eleElem.textContent) {
        const ele = parseFloat(eleElem.textContent);
        if (!isNaN(ele)) {
          if (prevEle !== null && ele > prevEle) {
            totalEleGain += ele - prevEle;
          }
          prevEle = ele;
        }
      }
    }
  }

  return {
    coordinates: downsampleCoordinates(coordinates),
    distanceKm: parseFloat(totalDistance.toFixed(2)),
    elevationM: Math.round(totalEleGain),
  };
}

// Generate downloadable GPX XML string from coordinates
export function generateGpxXml(title: string, coordinates: [number, number][]): string {
  const pointsXml = coordinates
    .map(([lat, lng]) => `      <trkpt lat="${lat}" lon="${lng}"><ele>0</ele></trkpt>`)
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<gpx version="1.1" creator="TRACKS GPX Archive" xmlns="http://www.topografix.com/GPX/1/1">
  <metadata>
    <name>${title}</name>
    <time>${new Date().toISOString()}</time>
  </metadata>
  <trk>
    <name>${title}</name>
    <trkseg>
${pointsXml}
    </trkseg>
  </trk>
</gpx>`;
}
