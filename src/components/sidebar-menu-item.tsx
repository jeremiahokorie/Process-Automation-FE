import { useLocation, Link } from "react-router-dom";
import { useState } from "react";
import { BsChevronRight } from "react-icons/bs";
import { MenuList } from "@/types/sidenav-item";
import { useSideBarToggle } from "@/hooks/use-sidebar-toggle";
import { cn } from "@/lib/utils";

export default function SideBarMenuItem({ item }: { item: MenuList }) {
  const { toggleCollapse, invokeToggleCollapse } = useSideBarToggle();

  const location = useLocation();
  const { pathname } = location;

  const [subMenuOpen, setSubMenuOpen] = useState(false);

  const toggleSubMenu = () => {
    setSubMenuOpen(!subMenuOpen);
  };

  // Handle sidebar closing on mobile/tablet when navigating
  const handleNavigation = () => {
    const isMobileOrTablet = window.matchMedia("(max-width: 1024px)").matches;
    if (isMobileOrTablet && !toggleCollapse) {
      invokeToggleCollapse();
    }
  };

  const inactiveLink = cn(
    "flex items-center min-h-[40px] h-full text-white py-2 px-4",
    "rounded-md transition duration-200",
    { "justify-center": toggleCollapse },
  );

  const activeLink = cn(
    "bg-[#1e3348] text-foreground shadow-md border border-gray-400",
  );

  const navMenuDropdownItem = cn(
    "text-red py-2 px-4 hover:text-caution transition duration-200 rounded-md",
    {
      "font-medium text-caution": true,
    },
  );

  const dropdownMenuHeaderLink = cn(inactiveLink, {
    "rounded-b-none": subMenuOpen,
    "w-full": true,
  });

  return (
    <div>
      {item.submenu ? (
        <div className="min-w-[18px]">
          <button
            type="button"
            className={`${dropdownMenuHeaderLink} ${
              pathname.includes(item.path) ? activeLink : ""
            }`}
            onClick={toggleSubMenu}
          >
            <div>{item.icon}</div>
            {!toggleCollapse && (
              <div className="flex flex-1 items-center justify-between">
                <span className="ml-3 cursor-pointer text-base font-semibold leading-6">
                  {item.title}
                </span>
                <div>
                  <BsChevronRight
                    className={`${
                      subMenuOpen ? "rotate-90" : ""
                    } ml-auto cursor-pointer stroke-2 text-xs`}
                  />
                </div>
              </div>
            )}
          </button>
          {subMenuOpen && !toggleCollapse && (
            <div className="bg-[#748397] rounded-none">
              <div className="grid gap-y-0 px-2 py-0 leading-3 text-white">
                {item.subMenuItems?.map((subItem) => {
                  const isActiveSubItem = pathname === subItem.path;
                  return (
                    <Link
                      key={subItem.path}
                      to={subItem.path}
                      onClick={handleNavigation}
                      className={`${navMenuDropdownItem} ${
                        isActiveSubItem
                          ? "border border-deepblue text-caution"
                          : ""
                      }`}
                    >
                      <span className="text-base font-normal">
                        {subItem.title}
                      </span>
                    </Link>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      ) : (
        <Link
          to={item.path}
          onClick={handleNavigation}
          className={`${inactiveLink} ${pathname.includes(item.path) ? activeLink : ""}`}
        >
          <div className="min-w-[20px]">{item.icon}</div>
          {!toggleCollapse && (
            <span className="ml-3 font-semibold leading-6">{item.title}</span>
          )}
        </Link>
      )}
    </div>
  );
}
