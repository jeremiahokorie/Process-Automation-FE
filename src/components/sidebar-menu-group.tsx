import classNames from "classnames";
import { useSideBarToggle } from "@/hooks/use-sidebar-toggle";
import SideBarMenuItem from "./sidebar-menu-item";
import { SideNavItemGroup } from "@/types/type";
// import { SideNavItemGroup } from "@/types/areas";

function SideBarMenuGroup({
  menuGroup,
  activePath,
}: {
  menuGroup: SideNavItemGroup;
  /** The one menu path to highlight. */
  activePath?: string;
}) {
  const { toggleCollapse } = useSideBarToggle();

  const menuGroupTitleSyle = classNames(
    "py-4 tracking-[.1rem] font-normal uppercase text-xs text-white opacity-70",
    {
      "text-center": toggleCollapse,
    },
  );
  return (
    <>
      <h3 className={menuGroupTitleSyle}>
        {!toggleCollapse ? menuGroup.title : "..."}
      </h3>
      {menuGroup.menuList?.map((item: any, index: any) => {
        return (
          <SideBarMenuItem
            key={index}
            item={item}
            isActive={item.path === activePath}
          />
        );
      })}
    </>
  );
}

export default SideBarMenuGroup;
