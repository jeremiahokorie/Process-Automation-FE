import { Outlet } from "react-router-dom";
import Header from "@/components/header";
import Pagewrapper from "@/components/pagewrapper";
import SideBar from "@/components/sidebar";
import AccessGuard from "@/routes/access-guard";

export default function RootLayout() {
  return (
    <div>
      <SideBar />
      {/* <Pagewrapper>{children}</Pagewrapper> */}
      <div className="flex h-full w-full flex-col">
        <Header />
        <Pagewrapper>
          <AccessGuard>
            <Outlet />
          </AccessGuard>
        </Pagewrapper>
      </div>
    </div>
  );
}
