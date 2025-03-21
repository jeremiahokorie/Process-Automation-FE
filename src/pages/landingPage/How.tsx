// import howImage from "../../assets/howItwork.png";
import reg from "../../assets/box-return.png";
import load from "../../assets/bell (1).png";
import trans from "../../assets/box-return (1).png";
import deli from "../../assets/delivery.png";
import line1 from "../../assets/Line 1.png";
import line2 from "../../assets/Line 2.png";
import line3 from "../../assets/Line 3.png";

// const How = () => {
//   return (
//     <section id="how">
//       <div className="bg-deepblue text-white py-16">
//         <div className=" container pt-10 w-full">
//           <img
//             src={howImage}
//             alt="how image"
//             className="fluid w-full bg-deepblue"
//           />
//         </div>
//         {/* <div className="container py-10 lg:py-10">
//           <p className="text-center text-sm">How it works</p>
//           <h3 className="text-center pt-0 font-extrabold md:text-2xl md:leading-7 tracking-[-5%] text-xl leading-5">
//             How We Deliver Your Parcel
//           </h3>
//           <div className="container pt-10">
//             <img
//               src={howImage}
//               alt="how image"
//               className="fluid lg:pl-16 bg-deepblue"
//             />
//           </div>
//         </div> */}
//       </div>
//     </section>
//   );
// };

// export default How;

const How = () => {
  return (
    <div className="bg-deepblue text-white">
      <div className="container md:pt-24 py-10 ">
        {/* add container here */}
        <p className="text-center text-sm font-jarkartaLight pb-4">
          How it works
        </p>
        <h3 className="text-center pt-0 font-extrabold font-jarkartaBold md:text-2xl md:leading-7 tracking-[-5%] text-xl leading-5">
          How We Deliver Your Parcel
        </h3>
        <div className="lg:block hidden pt-8">
          <div className="grid grid-flow-col grid-rows-3 gap-2">
            <div className="row-span-1 row-start-2">
              <div className="flex flex-col items-center justify-center relative">
                <img
                  src={line1}
                  alt="parcel register"
                  className="absolute border-white mt-[4rem] mb-[23rem] ml-[21rem] h-[130px]"
                />
                {/* <span className="absolute border-dashed border-[0.1px] width-[20px] h-[280px] border-white rotate-[60deg] mt-[5rem] mb-[23rem] ml-[21rem]"></span> */}
                <span className="h-20 w-20 rounded-full bg-[#B7EEFF]">
                  <img src={reg} alt="parcel register" />
                </span>
                <div className="pt-3 text-center">
                  <h3 className="text-xl font-bold font-jarkartaBold">
                    Parcel Register
                  </h3>
                  <p className="text-sm font-light font-jarkartaLight ">
                    Start by carefully logging your parcel into our system,
                    ensuring all details are accurate and your package is ready
                    for its journey.
                  </p>
                </div>
              </div>
            </div>
            <div className="row-span-2 row-end-3">
              <div className="flex flex-col items-center justify-center relative">
                <img
                  src={line2}
                  alt="parcel register"
                  className="absolute border-white mt-[4rem] ml-[21rem] h-[130px]"
                />
                {/* <span className="absolute border border-dashed border-t-4 width-[20px] h-[292px] border-white rotate-[-60deg] ml-[21rem] mt-[5rem]"></span> */}
                <span className="h-20 w-20 rounded-full bg-[#FAE1BA]">
                  <img src={load} alt="Parcel Loading" />
                </span>
                <div className="pt-4 text-center">
                  <h3 className="text-xl font-bold font-jarkartaBold">
                    Parcel Loading
                  </h3>
                  <p className="text-sm font-light font-jarkartaLight ">
                    Your parcel is carefully loaded onto our bikes/vehicles,
                    packed with the utmost care to guarantee safety during
                    transit.
                  </p>
                </div>
              </div>
            </div>
            <div className="row-span-3 row-start-2">
              <div className="flex flex-col items-center justify-center relative">
                <img
                  src={line3}
                  alt="parcel register"
                  className="absolute border-white mt-[5rem] mb-[24rem] ml-[21rem] h-[130px]"
                />
                {/* <span className="absolute border border-dashed border-t-4 width-[20px] h-[290px] border-white rotate-[60deg] mt-[5rem] mb-[24rem] ml-[21rem]"></span> */}
                <span className="h-20 w-20 rounded-full bg-[#A1FAF5]">
                  <img src={trans} alt="Parcel In-transit" />
                </span>
                <div className="pt-3 text-center">
                  <h3 className="text-xl font-bold font-jarkartaBold">
                    Parcel In-transit
                  </h3>
                  <p className="text-sm font-light font-jarkartaLight ">
                    With real-time tracking, we monitor your parcel as it moves
                    through our network, ensuring it stays on the fastest and
                    safest route to you.
                  </p>
                </div>
              </div>
            </div>
            <div className="row-start-1 row-end-4 lg:pl-5">
              <div className="flex flex-col items-center justify-center">
                <span className="h-20 w-20 rounded-full bg-[#FFBCBC]">
                  <img src={deli} alt="Parcel Delivery" />
                </span>
                <div className="pt-3 text-center">
                  <h3 className="text-xl font-bold font-jarkartaBold">
                    Parcel Delivery
                  </h3>
                  <p className="text-sm font-light font-jarkartaLight ">
                    Our delivery team brings your parcel right to your doorstep,
                    completing the journey with a smile and a commitment to
                    timely service.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="lg:hidden grid md:grid-cols-2 grid-cols-1 py-10 gap-14">
          <div className="flex flex-col items-center justify-center relative">
            {/* <span className="absolute border border-dashed width-[20px] h-[210px] border-white rotate-[60deg] mb-56 ml-72"></span> */}
            <span className="h-20 w-20 rounded-full bg-[#B7EEFF]">
              <img src={reg} alt="parcel register" />
            </span>
            <div className="pt-3 text-center">
              <h3 className="text-xl font-bold font-jarkartaBold">
                Parcel Register
              </h3>
              <p className="text-sm font-light font-jarkartaLight ">
                Start by carefully logging your parcel into our system, ensuring
                all details are accurate and your package is ready for its
                journey.
              </p>
            </div>
          </div>
          <div className="flex flex-col items-center justify-center relative">
            {/* <span className="absolute border border-dashed border-t-4 width-[20px] h-[150px] border-white rotate-[-50deg] ml-48 mt-20"></span> */}
            <span className="h-20 w-20 rounded-full bg-[#FAE1BA]">
              <img src={load} alt="Parcel Loading" />
            </span>
            <div className="pt-4 text-center">
              <h3 className="text-xl font-bold font-jarkartaBold">
                Parcel Loading
              </h3>
              <p className="text-sm font-light font-jarkartaLight ">
                Your parcel is carefully loaded onto our bikes/vehicles, packed
                with the utmost care to guarantee safety during transit.
              </p>
            </div>
          </div>
          <div className="flex flex-col items-center justify-center relative">
            {/* <span className="absolute border border-dashed border-t-4 width-[20px] h-[150px] border-white rotate-[50deg] mb-60 ml-44"></span> */}
            <span className="h-20 w-20 rounded-full bg-[#A1FAF5]">
              <img src={trans} alt="Parcel In-transit" />
            </span>
            <div className="pt-3 text-center">
              <h3 className="text-xl font-bold font-jarkartaBold">
                Parcel In-transit
              </h3>
              <p className="text-sm font-light font-jarkartaLight ">
                With real-time tracking, we monitor your parcel as it moves
                through our network, ensuring it stays on the fastest and safest
                route to you.
              </p>
            </div>
          </div>
          <div className="flex flex-col items-center justify-center">
            <span className="h-20 w-20 rounded-full bg-[#FFBCBC]">
              <img src={deli} alt="Parcel Delivery" />
            </span>
            <div className="pt-3 text-center">
              <h3 className="text-xl font-bold font-jarkartaBold">
                Parcel Delivery
              </h3>
              <p className="text-sm font-light font-jarkartaLight ">
                Our delivery team brings your parcel right to your doorstep,
                completing the journey with a smile and a commitment to timely
                service.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default How;

// const How = () => {
//   return (
//     <div className="bg-[#27374D] text-white font-sans">
//       <div className="container mx-auto py-20 px-8">
//         <h2 className="text-center text-xl mb-4">How it works</h2>
//         <h1 className="text-center text-3xl font-bold mb-16">
//           How We Deliver Your Parcel
//         </h1>

//         <div className="relative flex justify-between">
//           <div className="relative w-1/4 text-center">
//             <div className="rounded-full bg-[#D8E2DC] w-24 h-24 mx-auto flex items-center justify-center mb-4">
//               <i className="fa-solid fa-check text-2xl text-[#27374D]"></i>
//             </div>
//             <h3 className="font-semibold">Parcel Register</h3>
//             <p className="text-sm mt-2">
//               Lorem ipsum adalah contoh teks atau dummy dalam.
//             </p>
//           </div>

//           <div className="relative w-1/4 text-center">
//             <div className="rounded-full bg-[#FFDAC0] w-24 h-24 mx-auto flex items-center justify-center mb-4">
//               <i className="fa-solid fa-box-open text-2xl text-[#27374D]"></i>
//             </div>
//             <h3 className="font-semibold">Parcel Loading</h3>
//             <p className="text-sm mt-2">
//               Lorem ipsum adalah contoh teks atau dummy dalam.
//             </p>
//           </div>

//           <div className="relative w-1/4 text-center">
//             <div className="rounded-full bg-[#B8E0D2] w-24 h-24 mx-auto flex items-center justify-center mb-4">
//               <i className="fa-solid fa-truck text-2xl text-[#27374D]"></i>
//             </div>
//             <h3 className="font-semibold">Parcel In-transit</h3>
//             <p className="text-sm mt-2">
//               Lorem ipsum adalah contoh teks atau dummy dalam.
//             </p>
//           </div>

//           <div className="relative w-1/4 text-center">
//             <div className="rounded-full bg-[#FFB7B2] w-24 h-24 mx-auto flex items-center justify-center mb-4">
//               <i className="fa-solid fa-gift text-2xl text-[#27374D]"></i>
//             </div>
//             <h3 className="font-semibold">Parcel Delivery</h3>
//             <p className="text-sm mt-2">
//               Lorem ipsum adalah contoh teks atau dummy dalam.
//             </p>
//           </div>

//           <div className="connector connector-1-2 bg-red-700"></div>
//           <div className="connector connector-2-3 bg-green-700"></div>
//           <div className="connector connector-3-4 bg-blue-700"></div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default How;
