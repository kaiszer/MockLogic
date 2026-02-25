import { createId } from "@/lib/id";
import type {
  ButtonBehavior,
  ProjectModel,
  Rule,
  RuleAction,
  RuleCondition,
  RuntimeAlert,
  RuntimeState,
  UIElement,
  ValidationFailure,
} from "@/types/builder";

interface EngineContext {
  project: ProjectModel;
  runtime: RuntimeState;
}

interface EngineResult {
  runtime: RuntimeState;
  nextPageId?: string;
}

const withAlert = (runtime: RuntimeState, alert: Omit<RuntimeAlert, "id" | "createdAt">): RuntimeState => ({
  ...runtime,
  alerts: [
    {
      ...alert,
      id: createId("alert"),
      createdAt: Date.now(),
    },
    ...runtime.alerts,
  ].slice(0, 8),
});

const readSourceValue = (condition: RuleCondition, runtime: RuntimeState, sourceElement: UIElement | undefined) => {
  if (!sourceElement) {
    return undefined;
  }

  const simulated = sourceElement.validations.virtualState;
  if (simulated === "hasValue") {
    return "__HAS_VALUE__";
  }

  if (simulated === "empty") {
    return "";
  }

  return runtime.values[condition.sourceElementId];
};

export const evaluateCondition = (
  condition: RuleCondition,
  sourceElement: UIElement | undefined,
  runtime: RuntimeState,
): boolean => {
  const value = readSourceValue(condition, runtime, sourceElement);

  switch (condition.operator) {
    case "equals":
      return String(value ?? "") === String(condition.value ?? "");
    case "notEquals":
      return String(value ?? "") !== String(condition.value ?? "");
    case "checked":
      return value === true;
    case "unchecked":
      return value !== true;
    case "hasValue":
      return String(value ?? "").trim().length > 0 || value === "__HAS_VALUE__";
    case "empty":
      return String(value ?? "").trim().length === 0;
    default:
      return false;
  }
};

const applyAction = (
  action: RuleAction,
  context: EngineContext,
): { runtime: RuntimeState; nextPageId?: string } => {
  let runtime = context.runtime;
  let nextPageId: string | undefined;

  const withOverride = (targetElementId: string, patch: { visible?: boolean; enabled?: boolean }) => {
    runtime = {
      ...runtime,
      elementOverrides: {
        ...runtime.elementOverrides,
        [targetElementId]: {
          ...runtime.elementOverrides[targetElementId],
          ...patch,
        },
      },
    };
  };

  if ((action.type === "show" || action.type === "hide") && action.targetElementId) {
    withOverride(action.targetElementId, { visible: action.type === "show" });
  }

  if ((action.type === "enable" || action.type === "disable") && action.targetElementId) {
    withOverride(action.targetElementId, { enabled: action.type === "enable" });
  }

  if (action.type === "navigate" && action.targetPageId) {
    nextPageId = action.targetPageId;
  }

  if (action.type === "alert" && action.alert) {
    runtime = withAlert(runtime, action.alert);
  }

  if (action.type === "submit") {
    runtime = withAlert(runtime, {
      severity: "success",
      title: "Submit simulado",
      message: "La acción de envío fue ejecutada localmente.",
      icon: "✅",
    });
  }

  return { runtime, nextPageId };
};

const findElement = (project: ProjectModel, elementId: string) => {
  for (const page of project.pages) {
    const element = page.elements.find((item) => item.id === elementId);
    if (element) {
      return element;
    }
  }

  return undefined;
};

const executeRule = (rule: Rule, context: EngineContext): EngineResult => {
  const sourceElement = findElement(context.project, rule.condition.sourceElementId);
  if (!evaluateCondition(rule.condition, sourceElement, context.runtime)) {
    return { runtime: context.runtime };
  }

  let runtime = context.runtime;
  let nextPageId: string | undefined;

  for (const action of rule.actions) {
    const applied = applyAction(action, {
      project: context.project,
      runtime,
    });
    runtime = applied.runtime;
    nextPageId = applied.nextPageId ?? nextPageId;
  }

  return { runtime, nextPageId };
};

export const executeRules = (
  rules: Rule[],
  project: ProjectModel,
  runtime: RuntimeState,
): EngineResult => {
  const rulesById = new Map(rules.map((rule) => [rule.id, rule]));
  const visited = new Set<string>();

  const run = (rule: Rule, currentRuntime: RuntimeState): EngineResult => {
    if (!rule.enabled || visited.has(rule.id)) {
      return { runtime: currentRuntime };
    }

    visited.add(rule.id);
    let result = executeRule(rule, { project, runtime: currentRuntime });

    for (const chainRuleId of rule.chainRuleIds ?? []) {
      const chained = rulesById.get(chainRuleId);
      if (!chained) {
        continue;
      }
      result = run(chained, result.runtime);
    }

    return result;
  };

  let output: EngineResult = { runtime };
  for (const rule of rules) {
    output = run(rule, output.runtime);
  }

  return output;
};

const isValueEmpty = (value: string | number | boolean | undefined): boolean => {
  if (value === undefined || value === null) {
    return true;
  }

  if (typeof value === "boolean") {
    return false;
  }

  return String(value).trim().length === 0;
};

const validateDataType = (value: string | number | boolean | undefined, dataType: UIElement["validations"]["dataType"], customRegex?: string) => {
  if (isValueEmpty(value) || !dataType) {
    return true;
  }

  const asString = String(value);

  switch (dataType) {
    case "number":
      return Number.isFinite(Number(asString));
    case "email":
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(asString);
    case "custom":
      if (!customRegex) {
        return true;
      }
      try {
        return new RegExp(customRegex).test(asString);
      } catch {
        return false;
      }
    default:
      return true;
  }
};

export const runButtonValidations = (
  pageElements: UIElement[],
  behavior: ButtonBehavior,
  runtime: RuntimeState,
): ValidationFailure[] => {
  const failures: ValidationFailure[] = [];

  if (behavior.validateRequired) {
    for (const element of pageElements) {
      if (!element.visible || element.type === "button") {
        continue;
      }
      if (element.validations.required && isValueEmpty(runtime.values[element.id])) {
        failures.push({
          elementId: element.id,
          reason: `${element.properties.label} es obligatorio.`,
        });
      }
    }
  }

  if (behavior.validateDataTypes) {
    for (const element of pageElements) {
      if (element.type !== "textbox" && element.type !== "numberInput") {
        continue;
      }
      const isValid = validateDataType(
        runtime.values[element.id],
        element.validations.dataType,
        element.validations.customRegex,
      );

      if (!isValid) {
        failures.push({
          elementId: element.id,
          reason: `${element.properties.label} no cumple el tipo ${element.validations.dataType}.`,
        });
      }
    }
  }

  const notCompleted = behavior.validationTable.filter((item) => item.status === "not_completed");
  if (notCompleted.length > 0) {
    failures.push({
      elementId: "validation_table",
      reason: `Pendientes: ${notCompleted.map((item) => item.name).join(", ")}`,
    });
  }

  return failures;
};

export const executeButtonActions = (
  actions: RuleAction[],
  project: ProjectModel,
  runtime: RuntimeState,
): EngineResult => {
  let currentRuntime = runtime;
  let nextPageId: string | undefined;

  for (const action of actions) {
    const applied = applyAction(action, { project, runtime: currentRuntime });
    currentRuntime = applied.runtime;
    nextPageId = applied.nextPageId ?? nextPageId;
  }

  return { runtime: currentRuntime, nextPageId };
};

export const createValidationAlert = (
  behavior: ButtonBehavior,
  failures: ValidationFailure[],
): RuntimeAlert => ({
  ...behavior.defaultAlert,
  message: `${behavior.defaultAlert.message}\n${failures.map((item) => `• ${item.reason}`).join("\n")}`,
  id: createId("alert"),
  createdAt: Date.now(),
});
