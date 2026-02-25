import { describe, expect, it } from "vitest";
import { executeRules, runButtonValidations } from "./rule-engine";
import type { ProjectModel, RuntimeState, UIElement } from "../types/builder";

const baseRuntime: RuntimeState = {
  values: {},
  elementOverrides: {},
  alerts: [],
};

describe("rule-engine", () => {
  it("executes show/hide rule based on dropdown value", () => {
    const dropdown: UIElement = {
      id: "dropdown_1",
      type: "dropdown",
      visible: true,
      enabled: true,
      properties: {
        label: "Dropdown",
        options: ["Option A", "Option B"],
      },
      validations: {
        virtualState: "none",
      },
      logic: [
        {
          id: "rule_1",
          name: "show textbox on A",
          enabled: true,
          condition: {
            sourceElementId: "dropdown_1",
            operator: "equals",
            value: "Option A",
          },
          actions: [
            {
              type: "show",
              targetElementId: "textbox_1",
            },
          ],
        },
      ],
      behaviors: {},
    };

    const textbox: UIElement = {
      id: "textbox_1",
      type: "textbox",
      visible: true,
      enabled: true,
      properties: {
        label: "Textbox",
      },
      validations: {
        virtualState: "none",
      },
      logic: [],
      behaviors: {},
    };

    const project: ProjectModel = {
      id: "project_1",
      name: "test",
      pages: [
        {
          id: "page_1",
          name: "Page 1",
          elements: [dropdown, textbox],
        },
      ],
      activePageId: "page_1",
      globalLogic: [],
    };

    const result = executeRules(dropdown.logic, project, {
      ...baseRuntime,
      values: {
        dropdown_1: "Option A",
      },
    });

    expect(result.runtime.elementOverrides.textbox_1?.visible).toBe(true);
  });

  it("returns failures for required field and validation table pending items", () => {
    const textbox: UIElement = {
      id: "textbox_required",
      type: "textbox",
      visible: true,
      enabled: true,
      properties: {
        label: "Correo",
      },
      validations: {
        required: true,
        dataType: "email",
        virtualState: "none",
      },
      logic: [],
      behaviors: {},
    };

    const failures = runButtonValidations(
      [textbox],
      {
        validateRequired: true,
        validateDataTypes: true,
        validateConditionalRules: true,
        defaultAlert: {
          severity: "warning",
          title: "Invalid",
          message: "Fix",
        },
        validationTable: [
          {
            id: "item_1",
            name: "Aprobación legal",
            status: "not_completed",
          },
        ],
        actions: [],
      },
      baseRuntime,
    );

    expect(failures.length).toBeGreaterThan(0);
    expect(failures.some((item) => item.reason.includes("obligatorio"))).toBe(true);
    expect(failures.some((item) => item.reason.includes("Aprobación legal"))).toBe(true);
  });
});
