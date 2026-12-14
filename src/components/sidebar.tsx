import classNames from "classnames";
import { useSideBarToggle } from "@/hooks/use-sidebar-toggle";
import SideBarMenuGroup from "./sidebar-menu-group";
// import SIDENAV_ITEMS from "@/routes/menu-constant";
import { cn } from "@/lib/utils";
import SIDENAV_ITEMS from "@/routes/menu-list";
import IdleTimerModal from "./idle-timer-modal";
import useAuthStore from "@/stores/user-store";
import useUserRoles from "@/hooks/use-user-roles";

function SideBar() {
  // const { modalIsOpen } = useGlobalProvider();
  const { toggleCollapse } = useSideBarToggle();
  const role = useAuthStore((state) => state.role);
  const { canManageFees } = useUserRoles();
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
        })}>
        {/* {mounted && <h2>LOGO</h2>} */}
        <div className="flex items-center gap-2">
          <img src="/abia_logo.png" alt="logo" className="h-8 w-8" />
          <div
            className={cn("min-w-max text-sidebar-foreground", {
              hidden: toggleCollapse,
            })}>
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
          {SIDENAV_ITEMS.filter((item: any) => {
            if (role === "USER") {
              return item.title === "Users";
            }
            return true;
          })
            .map((item: any) => {
              const allowedWardRoles = ["WARD_LEADER", "ADMIN", "SUPERADMIN"];

              return {
                ...item,
                menuList: item.menuList.filter((menu: any) => {
                  if (menu.path === "/wards/submit" || menu.path === "/wards/dashboard") {
                    return allowedWardRoles.includes(role);
                  }
                  if (menu.path === "/revenue") {
                    return canManageFees;
                  }
                  return true;
                }),
              };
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
