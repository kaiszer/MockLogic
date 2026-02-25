import type { UIElementType } from "@/types/builder";

export const componentLibrary: Array<{ type: UIElementType; label: string }> = [
  { type: "textbox", label: "Textbox" },
  { type: "numberInput", label: "Number Input" },
  { type: "dropdown", label: "Dropdown / Combobox" },
  { type: "checkbox", label: "Checkbox" },
  { type: "radio", label: "Radio Button" },
  { type: "button", label: "Button" },
  { type: "label", label: "Label" },
  { type: "container", label: "Container / Section" },
  { type: "table", label: "Simple Table" },
  { type: "pageNavigation", label: "Page Navigation" },
];
