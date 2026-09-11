import classNames from "classnames";
import { useSideBarToggle } from "@/hooks/use-sidebar-toggle";
import SideBarMenuGroup from "./sidebar-menu-group";
// import SIDENAV_ITEMS from "@/routes/menu-constant";
import { cn } from "@/lib/utils";
import SIDENAV_ITEMS from "@/routes/menu-list";
import IdleTimerModal from "./idle-timer-modal";
import useAuthStore from "@/stores/user-store";

function SideBar() {
  // const { modalIsOpen } = useGlobalProvider();
  const { toggleCollapse } = useSideBarToggle();
  const role = useAuthStore((state) => state.role);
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
          <img src="/abia_logo.png" alt="logo" className="h-8 w-8" />
          <div
            className={cn("min-w-max text-sidebar-foreground", {
              hidden: toggleCollapse,
            })}
          >
            <h3 className="text-2xl font-thin leading-5">
              Abia<span className="font-extrabold">State </span>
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
          {SIDENAV_ITEMS.filter((item: any) =>
            role === "USER" ? item.title !== "Admin" : true,
          )
            .map((item: any) => {
              if (item.title === "Users") {
                return {
                  ...item,
                  menuList: item.menuList.filter((menu: any) =>
                    menu.path === "/wards/submit" ? role === "USER" : true,
                  ),
                };
              }

              if (item.title === "Admin") {
                return {
                  ...item,
                  menuList: item.menuList.filter((menu: any) =>
                    menu.path === "/wards/dashboard"
                      ? role === "SUPERADMIN"
                      : true,
                  ),
                };
              }

              return item;
            })
            .map((item: any) => {
              return <SideBarMenuGroup key={item.title} menuGroup={item} />;
            })}
        </div>
      </nav>
      <IdleTimerModal />
    </aside>
  );
}

export default SideBar;
