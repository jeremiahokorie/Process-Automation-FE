import classNames from "classnames";
import { useSideBarToggle } from "@/hooks/use-sidebar-toggle";
import SideBarMenuGroup from "./sidebar-menu-group";
// import SIDENAV_ITEMS from "@/routes/menu-constant";
import { cn } from "@/lib/utils";
import SIDENAV_ITEMS from "@/routes/menu-list";
import { findActivePath, getVisibleMenu } from "@/routes/access";
import { useLocation } from "react-router-dom";
import useGetDemandNoticeDashboard from "@/api/demand-notices/use-get-demand-notice-dashboard";
import useGetMyDemandNotices from "@/api/demand-notices/use-get-my-demand-notices";
import useGetPendingApprovalSummary from "@/api/inspection/use-get-pending-approval-summary";
import IdleTimerModal from "./idle-timer-modal";
import useAccess from "@/hooks/use-access";
import useBranding from "@/hooks/use-branding";
import { splitAppName } from "@/lib/branding";

function SideBar() {
  // const { modalIsOpen } = useGlobalProvider();
  const { toggleCollapse } = useSideBarToggle();
  const { access, isSuperAdmin, isGlobalAdmin } = useAccess();
  const { pathname } = useLocation();
  // "My Demand Notices" shows only to payers who have one.
  const { data: myNotices } = useGetMyDemandNotices({ page: 0, size: 1 });
  const { data: noticeDashboard } = useGetDemandNoticeDashboard(isSuperAdmin);
  const { data: pendingApprovals } =
    useGetPendingApprovalSummary(isGlobalAdmin);
  const waitingDecisions = noticeDashboard
    ? noticeDashboard.pendingApprovals +
      noticeDashboard.pendingAdjustments +
      noticeDashboard.pendingObjections
    : 0;
  const menu = getVisibleMenu(
    SIDENAV_ITEMS,
    access,
    myNotices?.totalElements ? [] : ["/my-demand-notices"],
  ).map((group) => ({
    ...group,
    menuList: group.menuList.map((item) =>
      item.path === "/approvals/demand-notices"
        ? { ...item, badge: waitingDecisions }
        : item.path === "/approvals/pending"
          ? { ...item, badge: pendingApprovals?.total ?? 0 }
          : item,
    ),
  }));
  const activePath = findActivePath(
    pathname,
    menu.flatMap(({ menuList }) => menuList.map(({ path }) => path)),
  );
  const { appName, logoUrl } = useBranding();
  const [nameStart, nameRest] = splitAppName(appName);
  // const userEmail = localStorage.getItem("email");
  // const firstName = localStorage.getItem("firstName")!;
  // const lastName = localStorage.getItem("lastName")!;

  const asideStyle = classNames(
    "flex flex-col overflow-y-auto overflow-x-auto h-screen fixed bg-sidebar shadow-sm shadow-slate-500/40 transition duration-300 ease-in-out z-[50]",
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
          "flex flex-1 flex-col gap-2 pt-20 transition duration-300 ease-in-out",
          // {
          //   "bg-black/80 h-screen": modalIsOpen,
          // },
        )}
      >
        <div className="flex flex-col gap-2 px-4">
          {menu.map((group) => (
            <SideBarMenuGroup
              key={group.title}
              menuGroup={group}
              activePath={activePath}
            />
          ))}
        </div>
      </nav>
      <div className="flex flex-col items-center gap-2 border-t border-white/15 px-4 py-5 text-center">
        <img src={logoUrl} alt="" className="h-12 w-12 object-contain" />
        <p
          className={cn(
            "text-xs leading-snug text-white/80",
            toggleCollapse && "hidden",
          )}
        >
          State Government for a better state in Nigeria
        </p>
      </div>
      <IdleTimerModal />
    </aside>
  );
}

export default SideBar;
