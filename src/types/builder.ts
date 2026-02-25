export type UIElementType =
  | "textbox"
  | "numberInput"
  | "dropdown"
  | "checkbox"
  | "radio"
  | "button"
  | "label"
  | "container"
  | "table"
  | "pageNavigation"
  | "drawSquare"
  | "drawCircle"
  | "drawLine";

export type TextDataType = "text" | "number" | "email" | "custom";
export type VirtualState = "none" | "hasValue" | "empty";
export type Severity = "success" | "warning" | "error";

export type RuleOperator =
  | "equals"
  | "notEquals"
  | "checked"
  | "unchecked"
  | "hasValue"
  | "empty";

export type RuleActionType =
  | "show"
  | "hide"
  | "enable"
  | "disable"
  | "navigate"
  | "alert"
  | "submit";

export interface AlertConfig {
  severity: Severity;
  title: string;
  message: string;
  icon?: string;
}

export interface RuleCondition {
  sourceElementId: string;
  operator: RuleOperator;
  value?: string;
}

export interface RuleAction {
  type: RuleActionType;
  targetElementId?: string;
  targetPageId?: string;
  alert?: AlertConfig;
}

export interface Rule {
  id: string;
  name: string;
  enabled: boolean;
  condition: RuleCondition;
  actions: RuleAction[];
  chainRuleIds?: string[];
}

export interface ValidationTableItem {
  id: string;
  name: string;
  status: "completed" | "not_completed";
}

export interface ButtonBehavior {
  validateRequired: boolean;
  validateDataTypes: boolean;
  validateConditionalRules: boolean;
  defaultAlert: AlertConfig;
  validationTable: ValidationTableItem[];
  actions: RuleAction[];
}

export interface ElementValidations {
  required?: boolean;
  dataType?: TextDataType;
  customRegex?: string;
  virtualState?: VirtualState;
}

export interface ElementProperties {
  label: string;
  placeholder?: string;
  options?: string[];
  rows?: number;
  columns?: string[];
  navigationTargetPageId?: string;
  x?: number;
  y?: number;
  widthPx?: number;
  heightPx?: number;
  zIndex?: number;
  width?: "full" | "half";
}

export interface UIElement {
  id: string;
  type: UIElementType;
  visible: boolean;
  enabled: boolean;
  properties: ElementProperties;
  validations: ElementValidations;
  logic: Rule[];
  behaviors: {
    button?: ButtonBehavior;
  };
}

export interface PageModel {
  id: string;
  name: string;
  elements: UIElement[];
}

export interface ProjectModel {
  id: string;
  name: string;
  pages: PageModel[];
  activePageId: string;
  globalLogic: Rule[];
}

export interface RuntimeAlert extends AlertConfig {
  id: string;
  createdAt: number;
}

export interface RuntimeState {
  values: Record<string, string | number | boolean>;
  elementOverrides: Record<string, { visible?: boolean; enabled?: boolean }>;
  alerts: RuntimeAlert[];
}

export interface BuilderState {
  project: ProjectModel;
  selectedElementId: string | null;
  runtime: RuntimeState;
}

export type ValidationFailure = {
  elementId: string;
  reason: string;
};
