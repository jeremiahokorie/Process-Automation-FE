import classNames from "classnames";
import { useSideBarToggle } from "@/hooks/use-sidebar-toggle";
import SideBarMenuGroup from "./sidebar-menu-group";
// import SIDENAV_ITEMS from "@/routes/menu-constant";
import { cn } from "@/lib/utils";
import SIDENAV_ITEMS from "@/routes/menu-list";
import { getVisibleMenu } from "@/routes/access";
import IdleTimerModal from "./idle-timer-modal";
import useAccess from "@/hooks/use-access";
import useBranding from "@/hooks/use-branding";
import { splitAppName } from "@/lib/branding";

function SideBar() {
  // const { modalIsOpen } = useGlobalProvider();
  const { toggleCollapse } = useSideBarToggle();
  const { access } = useAccess();
  const { appName, logoUrl } = useBranding();
  const [nameStart, nameRest] = splitAppName(appName);
  // const userEmail = localStorage.getItem("email");
  // const firstName = localStorage.getItem("firstName")!;
  // const lastName = localStorage.getItem("lastName")!;

  const asideStyle = classNames(
    "overflow-y-auto overflow-x-auto h-screen fixed bg-sidebar shadow-sm shadow-slate-500/40 transition duration-300 ease-in-out z-[50]",
    {
      "w-[16rem]": !toggleCollapse,
      "sm:w-[5.4rem] sm:left-0 left-[-100%]": toggleCollapse,
      // "bg-black/80": modalIsOpen,
    },
  );

  return (
    <aside className={asideStyle}>
      <div
        className={classNames("sidebar-top fixed flex items-center px-4 py-4", {
          "w-[15rem]": !toggleCollapse,
          "left-[-100%] sm:left-0 sm:w-[5.4rem]": toggleCollapse,
          // "bg-black/80": modalIsOpen,
        })}
      >
        {/* {mounted && <h2>LOGO</h2>} */}
        <div className="flex items-center gap-2">
          <img src={logoUrl} alt="" className="h-8 w-8 object-contain" />
          <div
            className={cn("min-w-max text-sidebar-foreground", {
              hidden: toggleCollapse,
            })}
          >
            <h3 className="text-2xl font-thin leading-5">
              {nameStart}
              <span className="font-extrabold">{nameRest}</span>
            </h3>
          </div>
        </div>
      </div>
      <nav
        className={classNames(
          "flex flex-col gap-2 pt-20 transition duration-300 ease-in-out",
          // {
          //   "bg-black/80 h-screen": modalIsOpen,
          // },
        )}
      >
        <div className="flex flex-col gap-2 px-4">
          {getVisibleMenu(SIDENAV_ITEMS, access).map((group) => (
            <SideBarMenuGroup key={group.title} menuGroup={group} />
          ))}
        </div>
      </nav>
      <IdleTimerModal />
    </aside>
  );
}

export default SideBar;
