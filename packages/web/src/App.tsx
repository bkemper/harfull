import { GoogleMapsOverlay } from "@deck.gl/google-maps";
import { ScatterplotLayer } from "@deck.gl/layers";
import { APIProvider, Map, useMap } from "@vis.gl/react-google-maps";
import data from "../../../data/harford_property/output.json";
import { useEffect } from "react";

const GOOGLE_API_KEY = "AIzaSyDeCx-2lmsBKxIzQdwBokKSvBmVwrZuwu4";

function App() {
  return (
    <APIProvider
      apiKey={GOOGLE_API_KEY}
      disableUsageAttribution
      onError={console.error}
      onLoad={console.log}
      version="quarterly"
    >
      <Map
        colorScheme="FOLLOW_SYSTEM"
        defaultCenter={{
          lat: 39.59125403351979,
          lng: -76.34659486784821,
        }}
        defaultZoom={11}
        disableDefaultUI
        disableUsageAttribution
        gestureHandling="greedy"
        id="harford-county-properties"
        mapId="b36a93ec22eaa7284a7ef9a9"
        mapType="terrain"
        renderingType="VECTOR"
        reuseMaps
        style={{ width: "100vw", height: "100vh" }}
      >
        <Overlay />
      </Map>
    </APIProvider>
  );
}

type Property = {
  accountId: string;
  latitude: string;
  longitude: string;
  yearBuilt: string;
  // other fields are ignored
};

const mappableProperties = (data as unknown as Property[]).filter(
  (property: Property) => {
    return property.latitude !== "" && property.longitude !== "";
  }
);

function Overlay() {
  const map = useMap();

  useEffect(() => {
    const overlay = new GoogleMapsOverlay({
      interleaved: true,
      layers: [
        new ScatterplotLayer<Property>({
          id: "harford-properties",
          data: mappableProperties,
          getFillColor: (d: Property) => {
            return [255, 0, 177, 255];
          },
          getLineWidth: 0,
          getPosition: (d: Property) => [
            parseFloat(d.longitude),
            parseFloat(d.latitude),
          ],
          getRadius: 15,
        }),
      ],
    });

    overlay.setMap(map);

    return () => overlay.setMap(null);
  }, [map]);

  return null;
}

export default App;
