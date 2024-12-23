import howImage from "../../assets/how.png";

const How = () => {
  return (
    <div className="bg-deepblue text-white">
      <div className="container py-10 lg:py-10">
        {/* add container here */}
        <p className="text-center text-sm">How it works</p>
        <h3 className="text-center pt-0 font-extrabold md:text-2xl md:leading-7 tracking-[-5%] text-xl leading-5">
          How We Deliver Your Parcel
        </h3>
        <div className="container pt-10">
          <img
            src={howImage}
            alt="how image"
            className="fluid lg:pl-16 bg-deepblue"
          />
        </div>
      </div>
    </div>
  );
};

export default How;
