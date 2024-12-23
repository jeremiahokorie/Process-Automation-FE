import { BsList } from "react-icons/bs";
import { useSideBarToggle } from "@/hooks/use-sidebar-toggle";
import ThemeSwitcher from "./theme-switcher";
import UserNav from "./usenav";
import { cn } from "@/lib/utils";
// import useAuthStore from "@/stores/user-store";

export default function Header() {
  const { toggleCollapse, invokeToggleCollapse } = useSideBarToggle();
  // const logout = useAuthStore((state) => state.reset);
  const sidebarToggle = () => {
    invokeToggleCollapse();
  };

  // sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60
  const headerStyle = cn(
    "bg-sidebar fixed top-0 z-10 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 px-4 shadow-sm shadow-slate-500/40",
    {
      "sm:pl-[17rem]": !toggleCollapse,
      "sm:pl-[5.6rem]": toggleCollapse,
    },
  );

  return (
    <header className={headerStyle}>
      <div className="flex h-16 items-center justify-between">
        <button
          type="button"
          onClick={sidebarToggle}
          aria-label="sidebar"
          className="shrink-btn order-2 float-right ml-3 flex h-[30px] w-[30px] items-center justify-center rounded-md bg-sidebar-muted text-sidebar-muted-foreground shadow-md shadow-black/10 transition duration-300 ease-in-out hover:bg-foreground hover:text-background sm:order-1"
        >
          <BsList />
        </button>

        <div className="order-1 flex items-center justify-between gap-10 sm:order-2">
          <div className="">
            <ThemeSwitcher />
          </div>
          {/* <div>
            <RiNotification2Line size={20} cursor="pointer" />
          </div> */}
          {/* <div>
            <Button variant="outline" size="icon" onClick={() => logout()}>
              <IoLogInOutline size={23} color="red" cursor="pointer" />
            </Button>
          </div> */}
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-sidebar-muted text-center">
            <UserNav />
          </div>
        </div>
      </div>
    </header>
  );
}
