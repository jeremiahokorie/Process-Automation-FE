import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import RateForm from "./RateForm";
import TrackMap from "./TrackMap";
import RateFormNationWide from "./RateFormNationwide";

const Courier = () => {
  return (
    <section id="solutions">
      <div className="container pt-24">
        <h3 className="text-center pt-0 font-extrabold md:text-3xl md:leading-7 tracking-[-5%] text-xl leading-5">
          Global Courier{" "}
          <span className="text-flame font-jarkartaBold">Solution</span>
        </h3>
        <div className="py-16">
          <Tabs defaultValue="rates">
            <TabsList>
              <TabsTrigger value="rates">
                <span className="hidden md:block pr-2">Estimated </span> Same
                Day Rate
              </TabsTrigger>
              <TabsTrigger value="nationwide">
                <span className="hidden md:block pr-2"> Estimated </span> Nation
                Wide Rate
              </TabsTrigger>
              <TabsTrigger value="tracking">Tracking</TabsTrigger>
            </TabsList>
            <div className="bg-gray-100 p-8 rounded-lg">
              <TabsContent value="rates">
                <RateForm />
              </TabsContent>
              <TabsContent value="nationwide">
                <RateFormNationWide />
              </TabsContent>
              <TabsContent value="tracking">
                <TrackMap />
              </TabsContent>
            </div>
          </Tabs>
        </div>
      </div>
    </section>
  );
};

export default Courier;

{
  /* <div style="max-width:100%;list-style:none; transition: none;overflow:hidden;width:500px;height:500px;"><div id="gmap-canvas" style="height:100%; width:100%;max-width:100%;"><iframe style="height:100%;width:100%;border:0;" frameborder="0" src="https://www.google.com/maps/embed/v1/directions?origin=Yaba,+Lagos+Nigeria&destination=Ketu+Lagos&key=AIzaSyBFw0Qbyq9zTFTd-tUY6dZWTgaQzuU17R8"></iframe></div><a class="embed-ded-maphtml" rel="nofollow" href="https://www.bootstrapskins.com/themes" id="make-map-infor-mation">premium bootstrap themes</a><style>#gmap-canvas img{max-width:none!important;background:none!important;font-size: inherit;font-weight:inherit;}</style></div> */
}
