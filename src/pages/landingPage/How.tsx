import howImage from "../../assets/howItwork.png";

const How = () => {
  return (
    <section id="how">
      <div className="bg-deepblue text-white py-16">
        <div className=" container pt-10 w-full">
          <img
            src={howImage}
            alt="how image"
            className="fluid w-full bg-deepblue"
          />
        </div>
        {/* <div className="container py-10 lg:py-10">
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
        </div> */}
      </div>
    </section>
  );
};

export default How;

// const How = () => {
//   return (
//     <div className="bg-deepblue text-white">
//       <div className="container lg:pt-24">
//         {/* add container here */}
//         <p className="text-center text-sm">How it works</p>
//         <h3 className="text-center pt-0 font-extrabold md:text-2xl md:leading-7 tracking-[-5%] text-xl leading-5">
//           How We Deliver Your Parcel
//         </h3>
//         <div className="container pt-14">
//           <div className="grid grid-flow-col grid-rows-3 gap-2">
//             <div className="row-span-1 row-start-2">
//               <div className="flex flex-col items-center justify-center relative">
//                 <span className="absolute border border-dashed width-[20px] h-[210px] border-white rotate-[60deg] mb-56 ml-72"></span>
//                 <h2 className="h-20 w-20 rounded-full bg-[#B7EEFF]"></h2>
//                 <div className="pt-3 text-center">
//                   <h3 className="text-sm font-bold">Parcel Register</h3>
//                   <p className="text-sm">
//                     Lorem Ipsum adalah contoh teks atau dummy dalam.
//                   </p>
//                 </div>
//               </div>
//             </div>
//             <div className="row-span-2 row-end-3">
//               <div className="flex flex-col items-center justify-center relative">
//                 <span className="absolute border border-dashed border-t-4 width-[20px] h-[150px] border-white rotate-[-50deg] ml-48 mt-20"></span>
//                 <h2 className="h-20 w-20 rounded-full bg-[#FAE1BA]"></h2>
//                 <div className="pt-4 text-center">
//                   <h3 className="text-sm font-bold">Parcel Loading</h3>
//                   <p className="text-sm">
//                     Lorem Ipsum adalah contoh teks atau dummy dalam.
//                   </p>
//                 </div>
//               </div>
//             </div>
//             <div className="row-span-3 row-start-2">
//               <div className="flex flex-col items-center justify-center relative">
//                 <span className="absolute border border-dashed border-t-4 width-[20px] h-[150px] border-white rotate-[50deg] mb-60 ml-44"></span>
//                 <h2 className="h-20 w-20 rounded-full bg-[#A1FAF5]"></h2>
//                 <div className="pt-3 text-center">
//                   <h3 className="text-sm font-bold">Parcel In-transit</h3>
//                   <p className="text-sm">
//                     Lorem Ipsum adalah contoh teks atau dummy dalam.
//                   </p>
//                 </div>
//               </div>
//             </div>
//             <div className="row-start-1 row-end-4">
//               <div className="flex flex-col items-center justify-center">
//                 <h2 className="h-20 w-20 rounded-full bg-[#FFBCBC]"></h2>
//                 <div className="pt-3 text-center">
//                   <h3 className="text-sm font-bold">Parcel Delivery</h3>
//                   <p className="text-sm">
//                     Lorem Ipsum adalah contoh teks atau dummy dalam.
//                   </p>
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default How;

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
