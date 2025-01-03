import config from "@/@config";
import { MdLocationOff } from "react-icons/md";
// import React, { useEffect } from 'react';

const MapTrack = ({ allowedMap }: { allowedMap: boolean }) => {
  return (
    <div className="max-w-full list-none transition-none overflow-hidden w-[600px] h-[600px]">
      {allowedMap ? (
        <div id="gmap-canvas" className="h-full w-full max-w-full">
          <iframe
            className="h-full w-full border-0"
            frameBorder="0"
            src={`https://www.google.com/maps/embed/v1/directions?origin=${config.origin}&destination=${config.destination}&key=AIzaSyBFw0Qbyq9zTFTd-tUY6dZWTgaQzuU17R8`}
            allowFullScreen
            aria-hidden="false"
          ></iframe>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 text-gray-700">
          <div className="flex flex-col items-center p-8 bg-white shadow-md rounded-lg">
            <MdLocationOff className="text-red-500 text-6xl mb-4" />
            <h1 className="text-2xl font-semibold mb-2">Map Not Available</h1>
            <p className="text-center mb-4 text-gray-500">
              We're sorry, but the map view you're trying to access is not
              available at the moment.
            </p>
          </div>
        </div>
      )}

      <a
        className="hidden"
        rel="nofollow"
        href="https://www.bootstrapskins.com/themes"
        id="make-map-information"
      >
        Premium Bootstrap Themes
      </a>
      <style jsx>{`
        #gmap-canvas img {
          max-width: none !important;
          background: none !important;
          font-size: inherit;
          font-weight: inherit;
        }
      `}</style>
    </div>
  );
};

export default MapTrack;

// const CustomMap = () => {
//     useEffect(() => {
//         const initMap = () => {
//             const map = new window.google.maps.Map(document.getElementById('map'), {
//                 zoom: 14,
//                 center: { lat: 6.4281, lng: 3.4216 }, // Example center (Lagos)
//             });

//             const directionsService = new window.google.maps.DirectionsService();
//             const directionsRenderer = new window.google.maps.DirectionsRenderer({
//                 map: map,
//                 polylineOptions: {
//                     strokeColor: 'orange', // Change direction line color
//                     strokeOpacity: 0.8,
//                     strokeWeight: 6,
//                 },
//             });

//             const request = {
//                 origin: 'Tower, 4th/5th Floor, Fortune, 27/29 Adeyemo Alakija St, Victoria Island, Lagos',
//                 destination: '14 Theo Okunisi street, Ketu',
//                 travelMode: window.google.maps.TravelMode.DRIVING,
//             };

//             directionsService.route(request, (result, status) => {
//                 if (status === window.google.maps.DirectionsStatus.OK) {
//                     directionsRenderer.setDirections(result);
//                 } else {
//                     console.error('Directions request failed due to ' + status);
//                 }
//             });
//         };

//         if (window.google && window.google.maps) {
//             initMap();
//         } else {
//             console.error('Google Maps API failed to load.');
//         }
//     }, []);

//     return <div id="map" className="w-[600px] h-[600px]"></div>;
// };

// export default CustomMap;
