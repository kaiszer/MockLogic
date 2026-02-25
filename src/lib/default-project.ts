import { createId } from "@/lib/id";
import type {
  AlertConfig,
  ButtonBehavior,
  PageModel,
  ProjectModel,
  UIElement,
  UIElementType,
} from "@/types/builder";

const defaultAlert: AlertConfig = {
  severity: "warning",
  title: "Validación incompleta",
  message: "Revisa los campos requeridos.",
  icon: "!",
};

const defaultButtonBehavior = (): ButtonBehavior => ({
  validateRequired: true,
  validateDataTypes: true,
  validateConditionalRules: true,
  defaultAlert,
  validationTable: [],
  actions: [],
});

export const createElement = (type: UIElementType): UIElement => {
  const base: UIElement = {
    id: createId(type),
    type,
    visible: true,
    enabled: true,
    properties: {
      label: type,
      width: "full",
      x: 40,
      y: 40,
      widthPx: 260,
      heightPx: 72,
      zIndex: 1,
    },
    validations: {
      virtualState: "none",
    },
    logic: [],
    behaviors: {},
  };

  if (type === "textbox") {
    base.properties.label = "Textbox";
    base.properties.placeholder = "Escribe aquí...";
    base.validations.dataType = "text";
  }

  if (type === "numberInput") {
    base.properties.label = "Número";
    base.properties.placeholder = "0";
    base.validations.dataType = "number";
  }

  if (type === "dropdown") {
    base.properties.label = "Dropdown";
    base.properties.options = ["Option A", "Option B", "Option B"];
  }

  if (type === "checkbox") {
    base.properties.label = "Checkbox";
    base.properties.heightPx = 52;
  }

  if (type === "radio") {
    base.properties.label = "Radio";
    base.properties.options = ["Option 1", "Option 2"];
    base.properties.heightPx = 70;
  }

  if (type === "button") {
    base.properties.label = "Botón";
    base.properties.widthPx = 180;
    base.behaviors.button = defaultButtonBehavior();
  }

  if (type === "label") {
    base.properties.label = "Label";
    base.properties.heightPx = 48;
  }

  if (type === "container") {
    base.properties.label = "Sección";
    base.properties.widthPx = 320;
    base.properties.heightPx = 180;
  }

  if (type === "table") {
    base.properties.label = "Tabla";
    base.properties.rows = 3;
    base.properties.columns = ["Columna A", "Columna B"];
    base.properties.widthPx = 380;
    base.properties.heightPx = 200;
  }

  if (type === "pageNavigation") {
    base.properties.label = "Navegar";
    base.properties.widthPx = 240;
  }

  if (type === "drawSquare") {
    base.properties.label = "Square";
    base.properties.widthPx = 160;
    base.properties.heightPx = 160;
  }

  if (type === "drawCircle") {
    base.properties.label = "Circle";
    base.properties.widthPx = 160;
    base.properties.heightPx = 160;
  }

  if (type === "drawLine") {
    base.properties.label = "Line";
    base.properties.widthPx = 220;
    base.properties.heightPx = 48;
  }

  return base;
};

export const createPage = (name = "Nueva página"): PageModel => ({
  id: createId("page"),
  name,
  elements: [],
});

export const createDefaultProject = (): ProjectModel => {
  const page = createPage("Página 1");

  return {
    id: createId("project"),
    name: "UI Mockup & Logic Builder",
    pages: [page],
    activePageId: page.id,
    globalLogic: [],
  };
};
