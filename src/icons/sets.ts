import type { IconName } from "../components/icons";

export interface IconSet {
  directory: string;
  defaultFor?: string;
  files: Partial<Record<IconName, string>>;
}

export const ICON_SETS: Record<string, IconSet> = {
  adwaita: {
    directory: "adwaita",
    defaultFor: "adwaita",
    files: {
      close: "window-close-symbolic.svg",
      chevronDown: "pan-down-symbolic.svg",
      chevronRight: "pan-end-symbolic.svg",
      menu: "open-menu-symbolic.svg",
      search: "system-search-symbolic.svg",
      plus: "list-add-symbolic.svg",
      moreHorizontal: "view-more-horizontal-symbolic.svg",
      check: "object-select-symbolic.svg",
      folder: "folder-symbolic.svg",
      fileText: "text-x-generic-symbolic.svg",
      settings: "preferences-system-symbolic.svg",
      helpCircle: "help-about-symbolic.svg",
      warningTriangle: "dialog-warning-symbolic.svg",
      alertCircle: "dialog-error-symbolic.svg",
      panelRight: "sidebar-show-right-symbolic.svg",
      columns: "view-dual-symbolic.svg",
      eye: "view-reveal-symbolic.svg",
      task: "task-due-symbolic.svg",
    },
  },
};

export type IconSetName = keyof typeof ICON_SETS;
