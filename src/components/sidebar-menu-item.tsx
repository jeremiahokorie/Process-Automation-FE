import { useLocation, Link } from "react-router-dom";
import { useState, useEffect } from "react";
import { BsChevronRight } from "react-icons/bs";
// import { MenuList } from "@/types/sidenav-item";
import { useSideBarToggle } from "@/hooks/use-sidebar-toggle";
import { cn } from "@/lib/utils";
import { MenuList } from "@/types/sidenav-item";

export default function SideBarMenuItem({
  item,
  isActive,
}: {
  item: MenuList & { badge?: number };
  isActive?: boolean;
}) {
  const { toggleCollapse, invokeToggleCollapse } = useSideBarToggle();

  const location = useLocation();
  const { pathname } = location;

  // Initialize submenu as open by default if it has a submenu
  const [subMenuOpen, setSubMenuOpen] = useState(item.submenu ? true : false);

  // Effect to reopen submenu when sidebar expands
  useEffect(() => {
    if (!toggleCollapse && item.submenu) {
      setSubMenuOpen(false);
    }
  }, [toggleCollapse, item.submenu]);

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
    "bg-green-600 text-foreground shadow-md border border-gray-400",
  );

  const navMenuDropdownItem = cn(
    "text-red py-2 px-4 hover:text-caution transition duration-200 rounded-md",
    {
      "font-medium text-caution": true,
    },
  );

  const dropdownMenuHeaderLink = cn(inactiveLink, {
    "rounded-b-none": subMenuOpen && !toggleCollapse,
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
                <span className="ml-3 cursor-pointer text-sm font-semibold leading-6">
                  {item.title}
                </span>
                <div>
                  <BsChevronRight
                    className={`transform transition-transform duration-300 ease-in-out ${
                      subMenuOpen ? "rotate-90" : ""
                    } ml-auto cursor-pointer stroke-2 text-xs`}
                  />
                </div>
              </div>
            )}
          </button>
          {!toggleCollapse && (
            <div
              className={`overflow-hidden transition-all duration-500 ease-in-out ${
                subMenuOpen ? "max-h-auto opacity-100" : "max-h-0 opacity-0"
              }`}
            >
              <div className="rounded-b-md bg-opacity-50 bg-gray-800">
                <div className="grid gap-y-1 px-8 py-2 leading-3 text-gray-400">
                  {item.subMenuItems?.map((subItem) => {
                    const isActiveSubItem = pathname === subItem.path;
                    return (
                      <Link
                        key={subItem.path}
                        to={subItem.path}
                        onClick={handleNavigation}
                        className={`${navMenuDropdownItem} ${
                          isActiveSubItem
                            ? "border border-white text-white hover:text-white"
                            : ""
                        } transition-all duration-200 hover:translate-x-1`}
                      >
                        <span className="text-sm font-normal">
                          {subItem.title}
                        </span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      ) : (
        <Link
          to={item.path}
          onClick={handleNavigation}
          className={`${inactiveLink} ${isActive ? activeLink : ""}`}
          aria-current={isActive ? "page" : undefined}
        >
          <div className="relative min-w-[20px]">
            {item.icon}
            {toggleCollapse && !!item.badge && (
              <span className="absolute -right-2 -top-2 h-2.5 w-2.5 rounded-full bg-amber-400" />
            )}
          </div>
          {!toggleCollapse && (
            <span className="ml-3 flex-1 text-sm font-normal leading-6">
              {item.title}
            </span>
          )}
          {!toggleCollapse && !!item.badge && (
            <span
              className="ml-2 rounded-full bg-amber-400 px-2 text-xs font-bold text-black"
              aria-label={`${item.badge} waiting`}
            >
              {item.badge}
            </span>
          )}
        </Link>
      )}
    </div>
  );
}
