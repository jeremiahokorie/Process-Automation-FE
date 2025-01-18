import classNames from "classnames";
// import { useEffect, useState } from "react";
import { useSideBarToggle } from "@/hooks/use-sidebar-toggle";
import SideBarMenuGroup from "./sidebar-menu-group";
// import { SideBarLogo } from './sidebar-logo';
import SIDENAV_ITEMS from "@/routes/menu-list";
import { cn } from "@/lib/utils";
import { SideNavItem } from "@/types/sidenav-item";
import IdleTimerModal from "./idle-timer-modal";
// import logo from "../../public/logo.jpeg";

function SideBar() {
  // const [mounted, setMounted] = useState(false);
  const { toggleCollapse } = useSideBarToggle();

  const asideStyle = classNames(
    "bg-sidebar overflow-y-auto overflow-x-auto fixed h-full shadow-sm shadow-slate-500/40 transition duration-300 ease-in-out z-[50]",
    {
      "w-[17rem]": !toggleCollapse,
      "sm:w-[5.4rem] sm:left-0 left-[-100%]": toggleCollapse,
      // "bg-black/80": modalIsOpen,
    },
  );

  // useEffect(() => setMounted(true), []);

  return (
    <aside className={asideStyle}>
      <div
        className={cn(
          "sidebar-top fixed flex items-center px-4 py-4 backdrop-blur",
          // "shadow-sm shadow-slate-500/40",
          {
            "w-[17rem]": !toggleCollapse,
            "left-[-100%] sm:left-0 sm:w-[5.4rem]": toggleCollapse,
            // "bg-black/15": modalIsOpen,
          },
        )}
      >
        {/* {mounted && <h2>LOGO</h2>} */}
        <div className="flex gap-3">
          {/* <h3>Click & Ship</h3> */}
          {/* <img src={logo} alt="logo" className="h-16 w-16 rounded" /> */}
          <div
            className={cn("min-w-max pl-2 pt-2 text-white", {
              hidden: toggleCollapse,
            })}
          >
            <h3 className="text-2xl font-thin leading-5">
              Click<span className="font-extrabold">&Ship</span>
            </h3>
            <p className="w-full pt-2 text-xs font-extralight leading-3">
              Your number one shipping company
            </p>
          </div>
        </div>
      </div>
      <nav
        className={cn(
          "flex flex-col gap-2 pt-14 transition duration-300 ease-in-out",
          {
            // "h-screen bg-black/80": modalIsOpen,
          },
        )}
      >
        <div className="flex flex-col gap-5 px-4 pt-10">
          {SIDENAV_ITEMS.map((item: SideNavItem) => {
            return <SideBarMenuGroup key={item.title} menuGroup={item} />;
          })}
        </div>
      </nav>
      {/* <div style={{position:'absolute', bottom:'8px', left:'8px'}} className="p-10 w-auto">
        <img src={logo} alt="logo" className="" />
      </div> */}
      <IdleTimerModal />
    </aside>
  );
}

export default SideBar;
