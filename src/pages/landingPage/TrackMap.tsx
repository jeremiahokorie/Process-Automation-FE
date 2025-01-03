import MapTrack from "./Map";

const TrackMap = () => {
  const allowedMap = false;
  return (
    <section className="flex">
      <div className="lg:w-[17rem]">Hello1</div>
      <div>
        <MapTrack allowedMap={allowedMap} />
      </div>
    </section>
  );
};

export default TrackMap;
