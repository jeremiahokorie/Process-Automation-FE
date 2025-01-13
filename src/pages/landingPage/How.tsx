import howImage from "../../assets/how.png";

const How = () => {
  return (
    <section id="how">
      <div className="bg-deepblue-foreground text-white">
        <div className="pt-10 w-full">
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
//       <div className="container py-10 lg:py-24">
//         {/* add container here */}
//         <p className="text-center text-sm">How it works</p>
//         <h3 className="text-center pt-0 font-extrabold md:text-2xl md:leading-7 tracking-[-5%] text-xl leading-5">
//           How We Deliver Your Parcel
//         </h3>
//         <div className="container pt-20">
//           <div className="grid grid-flow-col grid-rows-3 gap-2">
//             <div className="row-span-1 row-start-2">
//               <div className="flex flex-col items-center justify-center relative">
//                 {/* <span className="absolute border border-dashed border-t-4 width-[20px] h-[250px] border-white rotate-[60deg] mb-60 ml-60"></span> */}
//                 <h2 className="h-20 w-20 rounded-full bg-red-600"></h2>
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
//                 {/* <span className="absolute border border-dashed border-t-4 width-[20px] h-[150px] border-white rotate-[-50deg] ml-48 mt-20"></span> */}
//                 <h2 className="h-20 w-20 rounded-full bg-green-600"></h2>
//                 <div className="pt-4 text-center">
//                   <h3 className="text-sm font-bold">Parcel Register</h3>
//                   <p className="text-sm">
//                     Lorem Ipsum adalah contoh teks atau dummy dalam.
//                   </p>
//                 </div>
//               </div>
//             </div>
//             <div className="row-span-3 row-start-2">
//               <div className="flex flex-col items-center justify-center relative">
//                 {/* <span className="absolute border border-dashed border-t-4 width-[20px] h-[150px] border-white rotate-[50deg] mb-60 ml-44"></span> */}
//                 <h2 className="h-20 w-20 rounded-full bg-blue-600"></h2>
//                 <div className="pt-3 text-center">
//                   <h3 className="text-sm font-bold">Parcel Register</h3>
//                   <p className="text-sm">
//                     Lorem Ipsum adalah contoh teks atau dummy dalam.
//                   </p>
//                 </div>
//               </div>
//             </div>
//             <div className="row-start-1 row-end-4">
//               <div className="flex flex-col items-center justify-center">
//                 <h2 className="h-20 w-20 rounded-full bg-yellow-600"></h2>
//                 <div className="pt-3 text-center">
//                   <h3 className="text-sm font-bold">Parcel Register</h3>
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
