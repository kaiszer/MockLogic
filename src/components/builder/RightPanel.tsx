import { createId } from "@/lib/id";
import type { PageModel, RuleActionType, UIElement } from "@/types/builder";

interface RightPanelProps {
  selectedElement: UIElement | null;
  activePage: PageModel;
  pages: PageModel[];
  onUpdateElement: (elementId: string, updater: (element: UIElement) => UIElement) => void;
  onDeleteElement: (elementId: string) => void;
  onAddRule: (elementId: string) => void;
}

const ruleActionTypes: RuleActionType[] = [
  "show",
  "hide",
  "enable",
  "disable",
  "navigate",
  "alert",
  "submit",
];

const labelForActionType: Record<RuleActionType, string> = {
  show: "Show",
  hide: "Hide",
  enable: "Enable",
  disable: "Disable",
  navigate: "Navigate",
  alert: "Alert",
  submit: "Submit",
};

export const RightPanel = ({
  selectedElement,
  activePage,
  pages,
  onUpdateElement,
  onDeleteElement,
  onAddRule,
}: RightPanelProps) => {
  if (!selectedElement) {
    return (
      <aside className="h-full w-80 min-w-64 max-w-[36rem] resize-x overflow-auto border-l border-zinc-200 bg-white p-4 text-black">
        <h2 className="text-sm font-semibold text-zinc-800">Properties & Logic</h2>
        <p className="mt-2 text-xs text-zinc-500">Selecciona un elemento del canvas para editar sus propiedades.</p>
      </aside>
    );
  }

  return (
    <aside className="h-full w-80 min-w-64 max-w-[36rem] resize-x overflow-auto border-l border-zinc-200 bg-white p-4 text-black">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-zinc-800">{selectedElement.type}</h2>
          <p className="text-xs text-zinc-500">{selectedElement.id}</p>
        </div>
        <button
          type="button"
          onClick={() => onDeleteElement(selectedElement.id)}
          className="rounded-md border border-rose-300 px-2 py-1 text-xs text-rose-600 hover:bg-rose-50"
        >
          Eliminar
        </button>
      </div>

      <div className="mt-4 space-y-4">
        <details open className="rounded-md border border-zinc-200 p-3">
          <summary className="cursor-pointer text-xs font-semibold uppercase tracking-wide text-zinc-500">
            Visual
          </summary>
          <div className="mt-3 space-y-2">
          <label className="block text-xs text-zinc-600">Label</label>
          <input
            className="w-full rounded-md border border-zinc-300 px-2 py-1 text-sm"
            value={selectedElement.properties.label}
            onChange={(event) =>
              onUpdateElement(selectedElement.id, (element) => ({
                ...element,
                properties: {
                  ...element.properties,
                  label: event.target.value,
                },
              }))
            }
          />

          {(selectedElement.type === "textbox" || selectedElement.type === "numberInput") && (
            <>
              <label className="block text-xs text-zinc-600">Placeholder</label>
              <input
                className="w-full rounded-md border border-zinc-300 px-2 py-1 text-sm"
                value={selectedElement.properties.placeholder ?? ""}
                onChange={(event) =>
                  onUpdateElement(selectedElement.id, (element) => ({
                    ...element,
                    properties: {
                      ...element.properties,
                      placeholder: event.target.value,
                    },
                  }))
                }
              />
            </>
          )}

          {(selectedElement.type === "dropdown" || selectedElement.type === "radio") && (
            <>
              <label className="block text-xs text-zinc-600">Options (coma separadas)</label>
              <input
                className="w-full rounded-md border border-zinc-300 px-2 py-1 text-sm"
                value={(selectedElement.properties.options ?? []).join(",")}
                onChange={(event) =>
                  onUpdateElement(selectedElement.id, (element) => ({
                    ...element,
                    properties: {
                      ...element.properties,
                      options: event.target.value
                        .split(",")
                        .map((item) => item.trim())
                        .filter(Boolean),
                    },
                  }))
                }
              />
            </>
          )}

          {selectedElement.type === "table" && (
            <>
              <label className="block text-xs text-zinc-600">Columnas (coma separadas)</label>
              <input
                className="w-full rounded-md border border-zinc-300 px-2 py-1 text-sm"
                value={(selectedElement.properties.columns ?? []).join(",")}
                onChange={(event) =>
                  onUpdateElement(selectedElement.id, (element) => ({
                    ...element,
                    properties: {
                      ...element.properties,
                      columns: event.target.value
                        .split(",")
                        .map((item) => item.trim())
                        .filter(Boolean),
                    },
                  }))
                }
              />
              <label className="block text-xs text-zinc-600">Rows</label>
              <input
                className="w-full rounded-md border border-zinc-300 px-2 py-1 text-sm"
                type="number"
                min={1}
                value={selectedElement.properties.rows ?? 1}
                onChange={(event) =>
                  onUpdateElement(selectedElement.id, (element) => ({
                    ...element,
                    properties: {
                      ...element.properties,
                      rows: Number(event.target.value),
                    },
                  }))
                }
              />
            </>
          )}

          {selectedElement.type === "pageNavigation" && (
            <>
              <label className="block text-xs text-zinc-600">Página destino</label>
              <select
                className="w-full rounded-md border border-zinc-300 px-2 py-1 text-sm"
                value={selectedElement.properties.navigationTargetPageId ?? ""}
                onChange={(event) =>
                  onUpdateElement(selectedElement.id, (element) => ({
                    ...element,
                    properties: {
                      ...element.properties,
                      navigationTargetPageId: event.target.value,
                    },
                    logic: [
                      {
                        id: `nav_rule_${element.id}`,
                        name: "Navegación",
                        enabled: true,
                        condition: {
                          sourceElementId: element.id,
                          operator: "hasValue",
                        },
                        actions: [
                          {
                            type: "navigate",
                            targetPageId: event.target.value,
                          },
                        ],
                      },
                    ],
                  }))
                }
              >
                <option value="">Seleccionar...</option>
                {pages.map((page) => (
                  <option key={page.id} value={page.id}>
                    {page.name}
                  </option>
                ))}
              </select>
            </>
          )}

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs text-zinc-600">X</label>
              <input
                className="w-full rounded-md border border-zinc-300 px-2 py-1 text-sm"
                type="number"
                value={selectedElement.properties.x ?? 0}
                onChange={(event) =>
                  onUpdateElement(selectedElement.id, (element) => ({
                    ...element,
                    properties: {
                      ...element.properties,
                      x: Number(event.target.value),
                    },
                  }))
                }
              />
            </div>
            <div>
              <label className="block text-xs text-zinc-600">Y</label>
              <input
                className="w-full rounded-md border border-zinc-300 px-2 py-1 text-sm"
                type="number"
                value={selectedElement.properties.y ?? 0}
                onChange={(event) =>
                  onUpdateElement(selectedElement.id, (element) => ({
                    ...element,
                    properties: {
                      ...element.properties,
                      y: Number(event.target.value),
                    },
                  }))
                }
              />
            </div>
            <div>
              <label className="block text-xs text-zinc-600">Width</label>
              <input
                className="w-full rounded-md border border-zinc-300 px-2 py-1 text-sm"
                type="number"
                min={80}
                value={selectedElement.properties.widthPx ?? 240}
                onChange={(event) =>
                  onUpdateElement(selectedElement.id, (element) => ({
                    ...element,
                    properties: {
                      ...element.properties,
                      widthPx: Number(event.target.value),
                    },
                  }))
                }
              />
            </div>
            <div>
              <label className="block text-xs text-zinc-600">Height</label>
              <input
                className="w-full rounded-md border border-zinc-300 px-2 py-1 text-sm"
                type="number"
                min={40}
                value={selectedElement.properties.heightPx ?? 72}
                onChange={(event) =>
                  onUpdateElement(selectedElement.id, (element) => ({
                    ...element,
                    properties: {
                      ...element.properties,
                      heightPx: Number(event.target.value),
                    },
                  }))
                }
              />
            </div>
          </div>
          </div>
        </details>

        <details open className="rounded-md border border-zinc-200 p-3">
          <summary className="cursor-pointer text-xs font-semibold uppercase tracking-wide text-zinc-500">
            Validation
          </summary>
          <div className="mt-3 space-y-2">
          <label className="flex items-center gap-2 text-xs text-zinc-600">
            <input
              type="checkbox"
              checked={Boolean(selectedElement.validations.required)}
              onChange={(event) =>
                onUpdateElement(selectedElement.id, (element) => ({
                  ...element,
                  validations: {
                    ...element.validations,
                    required: event.target.checked,
                  },
                }))
              }
            />
            Required
          </label>

          {(selectedElement.type === "textbox" || selectedElement.type === "numberInput") && (
            <>
              <label className="block text-xs text-zinc-600">Data type</label>
              <select
                className="w-full rounded-md border border-zinc-300 px-2 py-1 text-sm"
                value={selectedElement.validations.dataType ?? "text"}
                onChange={(event) =>
                  onUpdateElement(selectedElement.id, (element) => ({
                    ...element,
                    validations: {
                      ...element.validations,
                      dataType: event.target.value as "text" | "number" | "email" | "custom",
                    },
                  }))
                }
              >
                <option value="text">Text</option>
                <option value="number">Number</option>
                <option value="email">Email</option>
                <option value="custom">Custom</option>
              </select>

              {selectedElement.validations.dataType === "custom" && (
                <>
                  <label className="block text-xs text-zinc-600">Custom regex</label>
                  <input
                    className="w-full rounded-md border border-zinc-300 px-2 py-1 text-sm"
                    value={selectedElement.validations.customRegex ?? ""}
                    onChange={(event) =>
                      onUpdateElement(selectedElement.id, (element) => ({
                        ...element,
                        validations: {
                          ...element.validations,
                          customRegex: event.target.value,
                        },
                      }))
                    }
                  />
                </>
              )}
            </>
          )}

          <label className="block text-xs text-zinc-600">Virtual state</label>
          <select
            className="w-full rounded-md border border-zinc-300 px-2 py-1 text-sm"
            value={selectedElement.validations.virtualState ?? "none"}
            onChange={(event) =>
              onUpdateElement(selectedElement.id, (element) => ({
                ...element,
                validations: {
                  ...element.validations,
                  virtualState: event.target.value as "none" | "hasValue" | "empty",
                },
              }))
            }
          >
            <option value="none">None</option>
            <option value="hasValue">Simulate has value</option>
            <option value="empty">Simulate empty</option>
          </select>
          </div>
        </details>

        <details open className="rounded-md border border-zinc-200 p-3">
          <summary className="cursor-pointer text-xs font-semibold uppercase tracking-wide text-zinc-500">
            Logic Rules
          </summary>
          <div className="mt-3 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs text-zinc-500">Configura reglas condicionales</span>
            <button
              type="button"
              onClick={() => onAddRule(selectedElement.id)}
              className="rounded-md border border-zinc-300 px-2 py-1 text-xs hover:bg-zinc-100"
            >
              + Rule
            </button>
          </div>

          {selectedElement.logic.length === 0 ? (
            <p className="text-xs text-zinc-500">Sin reglas configuradas.</p>
          ) : (
            selectedElement.logic.map((rule, index) => {
              const action = rule.actions[0] ?? { type: "show" as const };
              return (
                <div key={rule.id} className="space-y-2 rounded-md border border-zinc-200 p-2">
                  <div className="flex items-center gap-2">
                    <input
                      className="w-full rounded border border-zinc-300 px-2 py-1 text-xs"
                      value={rule.name}
                      onChange={(event) =>
                        onUpdateElement(selectedElement.id, (element) => ({
                          ...element,
                          logic: element.logic.map((item, itemIndex) =>
                            itemIndex === index
                              ? {
                                  ...item,
                                  name: event.target.value,
                                }
                              : item,
                          ),
                        }))
                      }
                    />
                    <button
                      type="button"
                      className="rounded border border-rose-300 px-2 py-1 text-[10px] text-rose-600 hover:bg-rose-50"
                      onClick={() =>
                        onUpdateElement(selectedElement.id, (element) => ({
                          ...element,
                          logic: element.logic.filter((item) => item.id !== rule.id),
                        }))
                      }
                    >
                      Eliminar
                    </button>
                  </div>

                  <label className="block text-xs text-zinc-600">If source</label>
                  <select
                    className="w-full rounded border border-zinc-300 px-2 py-1 text-xs"
                    value={rule.condition.sourceElementId}
                    onChange={(event) =>
                      onUpdateElement(selectedElement.id, (element) => ({
                        ...element,
                        logic: element.logic.map((item, itemIndex) =>
                          itemIndex === index
                            ? {
                                ...item,
                                condition: {
                                  ...item.condition,
                                  sourceElementId: event.target.value,
                                },
                              }
                            : item,
                        ),
                      }))
                    }
                  >
                    {activePage.elements.map((element) => (
                      <option key={element.id} value={element.id}>
                        {element.properties.label} ({element.id})
                      </option>
                    ))}
                  </select>

                  <div className="grid grid-cols-2 gap-2">
                    <select
                      className="rounded border border-zinc-300 px-2 py-1 text-xs"
                      value={rule.condition.operator}
                      onChange={(event) =>
                        onUpdateElement(selectedElement.id, (element) => ({
                          ...element,
                          logic: element.logic.map((item, itemIndex) =>
                            itemIndex === index
                              ? {
                                  ...item,
                                  condition: {
                                    ...item.condition,
                                    operator: event.target.value as typeof item.condition.operator,
                                  },
                                }
                              : item,
                          ),
                        }))
                      }
                    >
                      <option value="equals">==</option>
                      <option value="notEquals">!=</option>
                      <option value="checked">checked</option>
                      <option value="unchecked">unchecked</option>
                      <option value="hasValue">has value</option>
                      <option value="empty">empty</option>
                    </select>
                    <input
                      className="rounded border border-zinc-300 px-2 py-1 text-xs"
                      value={rule.condition.value ?? ""}
                      placeholder="value"
                      onChange={(event) =>
                        onUpdateElement(selectedElement.id, (element) => ({
                          ...element,
                          logic: element.logic.map((item, itemIndex) =>
                            itemIndex === index
                              ? {
                                  ...item,
                                  condition: {
                                    ...item.condition,
                                    value: event.target.value,
                                  },
                                }
                              : item,
                          ),
                        }))
                      }
                    />
                  </div>

                  <label className="block text-xs text-zinc-600">Then</label>
                  <select
                    className="w-full rounded border border-zinc-300 px-2 py-1 text-xs"
                    value={action.type}
                    onChange={(event) =>
                      onUpdateElement(selectedElement.id, (element) => ({
                        ...element,
                        logic: element.logic.map((item, itemIndex) =>
                          itemIndex === index
                            ? {
                                ...item,
                                actions: [
                                  {
                                    ...action,
                                    type: event.target.value as RuleActionType,
                                  },
                                ],
                              }
                            : item,
                        ),
                      }))
                    }
                  >
                    {ruleActionTypes.map((type) => (
                      <option key={type} value={type}>
                        {labelForActionType[type]}
                      </option>
                    ))}
                  </select>

                  {(action.type === "show" ||
                    action.type === "hide" ||
                    action.type === "enable" ||
                    action.type === "disable") && (
                    <select
                      className="w-full rounded border border-zinc-300 px-2 py-1 text-xs"
                      value={action.targetElementId ?? ""}
                      onChange={(event) =>
                        onUpdateElement(selectedElement.id, (element) => ({
                          ...element,
                          logic: element.logic.map((item, itemIndex) =>
                            itemIndex === index
                              ? {
                                  ...item,
                                  actions: [
                                    {
                                      ...action,
                                      targetElementId: event.target.value,
                                    },
                                  ],
                                }
                              : item,
                          ),
                        }))
                      }
                    >
                      <option value="">Select target</option>
                      {activePage.elements.map((element) => (
                        <option key={element.id} value={element.id}>
                          {element.properties.label}
                        </option>
                      ))}
                    </select>
                  )}

                  {action.type === "navigate" && (
                    <select
                      className="w-full rounded border border-zinc-300 px-2 py-1 text-xs"
                      value={action.targetPageId ?? ""}
                      onChange={(event) =>
                        onUpdateElement(selectedElement.id, (element) => ({
                          ...element,
                          logic: element.logic.map((item, itemIndex) =>
                            itemIndex === index
                              ? {
                                  ...item,
                                  actions: [
                                    {
                                      ...action,
                                      targetPageId: event.target.value,
                                    },
                                  ],
                                }
                              : item,
                          ),
                        }))
                      }
                    >
                      <option value="">Select page</option>
                      {pages.map((page) => (
                        <option key={page.id} value={page.id}>
                          {page.name}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              );
            })
          )}
          </div>
        </details>

        {selectedElement.type === "button" && (
          <section className="space-y-3 rounded-md border border-zinc-200 p-3">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-zinc-500">Button Behavior</h3>

            <label className="flex items-center gap-2 text-xs text-zinc-600">
              <input
                type="checkbox"
                checked={Boolean(selectedElement.behaviors.button?.validateRequired)}
                onChange={(event) =>
                  onUpdateElement(selectedElement.id, (element) => ({
                    ...element,
                    behaviors: {
                      ...element.behaviors,
                      button: {
                        ...(element.behaviors.button ?? {
                          validateRequired: true,
                          validateDataTypes: true,
                          validateConditionalRules: true,
                          defaultAlert: {
                            severity: "warning",
                            title: "Validación incompleta",
                            message: "Revisa los campos requeridos.",
                          },
                          validationTable: [],
                          actions: [],
                        }),
                        validateRequired: event.target.checked,
                      },
                    },
                  }))
                }
              />
              Validate required fields
            </label>

            <label className="flex items-center gap-2 text-xs text-zinc-600">
              <input
                type="checkbox"
                checked={Boolean(selectedElement.behaviors.button?.validateDataTypes)}
                onChange={(event) =>
                  onUpdateElement(selectedElement.id, (element) => ({
                    ...element,
                    behaviors: {
                      ...element.behaviors,
                      button: {
                        ...(element.behaviors.button ?? {
                          validateRequired: true,
                          validateDataTypes: true,
                          validateConditionalRules: true,
                          defaultAlert: {
                            severity: "warning",
                            title: "Validación incompleta",
                            message: "Revisa los campos requeridos.",
                          },
                          validationTable: [],
                          actions: [],
                        }),
                        validateDataTypes: event.target.checked,
                      },
                    },
                  }))
                }
              />
              Validate data types
            </label>

            <div className="rounded border border-zinc-200 p-2">
              <p className="text-xs font-semibold text-zinc-600">Alert Configuration</p>
              <div className="mt-2 grid gap-2">
                <select
                  className="rounded border border-zinc-300 px-2 py-1 text-xs"
                  value={selectedElement.behaviors.button?.defaultAlert.severity ?? "warning"}
                  onChange={(event) =>
                    onUpdateElement(selectedElement.id, (element) => ({
                      ...element,
                      behaviors: {
                        ...element.behaviors,
                        button: {
                          ...(element.behaviors.button ?? {
                            validateRequired: true,
                            validateDataTypes: true,
                            validateConditionalRules: true,
                            defaultAlert: {
                              severity: "warning",
                              title: "Validación incompleta",
                              message: "Revisa los campos requeridos.",
                            },
                            validationTable: [],
                            actions: [],
                          }),
                          defaultAlert: {
                            ...(element.behaviors.button?.defaultAlert ?? {
                              severity: "warning",
                              title: "Validación incompleta",
                              message: "Revisa los campos requeridos.",
                            }),
                            severity: event.target.value as "success" | "warning" | "error",
                          },
                        },
                      },
                    }))
                  }
                >
                  <option value="success">Green (success)</option>
                  <option value="warning">Yellow (warning)</option>
                  <option value="error">Red (error)</option>
                </select>

                <input
                  className="rounded border border-zinc-300 px-2 py-1 text-xs"
                  value={selectedElement.behaviors.button?.defaultAlert.title ?? ""}
                  placeholder="Title"
                  onChange={(event) =>
                    onUpdateElement(selectedElement.id, (element) => ({
                      ...element,
                      behaviors: {
                        ...element.behaviors,
                        button: {
                          ...(element.behaviors.button ?? {
                            validateRequired: true,
                            validateDataTypes: true,
                            validateConditionalRules: true,
                            defaultAlert: {
                              severity: "warning",
                              title: "Validación incompleta",
                              message: "Revisa los campos requeridos.",
                            },
                            validationTable: [],
                            actions: [],
                          }),
                          defaultAlert: {
                            ...(element.behaviors.button?.defaultAlert ?? {
                              severity: "warning",
                              title: "Validación incompleta",
                              message: "Revisa los campos requeridos.",
                            }),
                            title: event.target.value,
                          },
                        },
                      },
                    }))
                  }
                />

                <textarea
                  className="rounded border border-zinc-300 px-2 py-1 text-xs"
                  value={selectedElement.behaviors.button?.defaultAlert.message ?? ""}
                  placeholder="Message"
                  onChange={(event) =>
                    onUpdateElement(selectedElement.id, (element) => ({
                      ...element,
                      behaviors: {
                        ...element.behaviors,
                        button: {
                          ...(element.behaviors.button ?? {
                            validateRequired: true,
                            validateDataTypes: true,
                            validateConditionalRules: true,
                            defaultAlert: {
                              severity: "warning",
                              title: "Validación incompleta",
                              message: "Revisa los campos requeridos.",
                            },
                            validationTable: [],
                            actions: [],
                          }),
                          defaultAlert: {
                            ...(element.behaviors.button?.defaultAlert ?? {
                              severity: "warning",
                              title: "Validación incompleta",
                              message: "Revisa los campos requeridos.",
                            }),
                            message: event.target.value,
                          },
                        },
                      },
                    }))
                  }
                />

                <input
                  className="rounded border border-zinc-300 px-2 py-1 text-xs"
                  value={selectedElement.behaviors.button?.defaultAlert.icon ?? ""}
                  placeholder="Optional icon"
                  onChange={(event) =>
                    onUpdateElement(selectedElement.id, (element) => ({
                      ...element,
                      behaviors: {
                        ...element.behaviors,
                        button: {
                          ...(element.behaviors.button ?? {
                            validateRequired: true,
                            validateDataTypes: true,
                            validateConditionalRules: true,
                            defaultAlert: {
                              severity: "warning",
                              title: "Validación incompleta",
                              message: "Revisa los campos requeridos.",
                            },
                            validationTable: [],
                            actions: [],
                          }),
                          defaultAlert: {
                            ...(element.behaviors.button?.defaultAlert ?? {
                              severity: "warning",
                              title: "Validación incompleta",
                              message: "Revisa los campos requeridos.",
                            }),
                            icon: event.target.value,
                          },
                        },
                      },
                    }))
                  }
                />
              </div>
            </div>

            <div className="rounded border border-zinc-200 p-2">
              <div className="mb-2 flex items-center justify-between">
                <p className="text-xs font-semibold text-zinc-600">Validation Table</p>
                <button
                  type="button"
                  className="rounded border border-zinc-300 px-2 py-1 text-xs hover:bg-zinc-100"
                  onClick={() =>
                    onUpdateElement(selectedElement.id, (element) => ({
                      ...element,
                      behaviors: {
                        ...element.behaviors,
                        button: {
                          ...(element.behaviors.button ?? {
                            validateRequired: true,
                            validateDataTypes: true,
                            validateConditionalRules: true,
                            defaultAlert: {
                              severity: "warning",
                              title: "Validación incompleta",
                              message: "Revisa los campos requeridos.",
                            },
                            validationTable: [],
                            actions: [],
                          }),
                          validationTable: [
                            ...(element.behaviors.button?.validationTable ?? []),
                            {
                              id: createId("check"),
                              name: `Item ${(element.behaviors.button?.validationTable ?? []).length + 1}`,
                              status: "not_completed",
                            },
                          ],
                        },
                      },
                    }))
                  }
                >
                  + Item
                </button>
              </div>

              <div className="space-y-2">
                {(selectedElement.behaviors.button?.validationTable ?? []).map((item) => (
                  <div key={item.id} className="grid grid-cols-[1fr_auto] gap-2">
                    <input
                      className="rounded border border-zinc-300 px-2 py-1 text-xs"
                      value={item.name}
                      onChange={(event) =>
                        onUpdateElement(selectedElement.id, (element) => ({
                          ...element,
                          behaviors: {
                            ...element.behaviors,
                            button: {
                              ...(element.behaviors.button ?? {
                                validateRequired: true,
                                validateDataTypes: true,
                                validateConditionalRules: true,
                                defaultAlert: {
                                  severity: "warning",
                                  title: "Validación incompleta",
                                  message: "Revisa los campos requeridos.",
                                },
                                validationTable: [],
                                actions: [],
                              }),
                              validationTable: (element.behaviors.button?.validationTable ?? []).map((row) =>
                                row.id === item.id
                                  ? {
                                      ...row,
                                      name: event.target.value,
                                    }
                                  : row,
                              ),
                            },
                          },
                        }))
                      }
                    />
                    <select
                      className="rounded border border-zinc-300 px-2 py-1 text-xs"
                      value={item.status}
                      onChange={(event) =>
                        onUpdateElement(selectedElement.id, (element) => ({
                          ...element,
                          behaviors: {
                            ...element.behaviors,
                            button: {
                              ...(element.behaviors.button ?? {
                                validateRequired: true,
                                validateDataTypes: true,
                                validateConditionalRules: true,
                                defaultAlert: {
                                  severity: "warning",
                                  title: "Validación incompleta",
                                  message: "Revisa los campos requeridos.",
                                },
                                validationTable: [],
                                actions: [],
                              }),
                              validationTable: (element.behaviors.button?.validationTable ?? []).map((row) =>
                                row.id === item.id
                                  ? {
                                      ...row,
                                      status: event.target.value as "completed" | "not_completed",
                                    }
                                  : row,
                              ),
                            },
                          },
                        }))
                      }
                    >
                      <option value="completed">Completed</option>
                      <option value="not_completed">Not Completed</option>
                    </select>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded border border-zinc-200 p-2">
              <div className="mb-2 flex items-center justify-between">
                <p className="text-xs font-semibold text-zinc-600">Additional Actions</p>
                <button
                  type="button"
                  className="rounded border border-zinc-300 px-2 py-1 text-xs hover:bg-zinc-100"
                  onClick={() =>
                    onUpdateElement(selectedElement.id, (element) => ({
                      ...element,
                      behaviors: {
                        ...element.behaviors,
                        button: {
                          ...(element.behaviors.button ?? {
                            validateRequired: true,
                            validateDataTypes: true,
                            validateConditionalRules: true,
                            defaultAlert: {
                              severity: "warning",
                              title: "Validación incompleta",
                              message: "Revisa los campos requeridos.",
                            },
                            validationTable: [],
                            actions: [],
                          }),
                          actions: [
                            ...(element.behaviors.button?.actions ?? []),
                            {
                              type: "submit",
                            },
                          ],
                        },
                      },
                    }))
                  }
                >
                  + Action
                </button>
              </div>

              <div className="space-y-2">
                {(selectedElement.behaviors.button?.actions ?? []).map((action, actionIndex) => (
                  <div key={`action_${actionIndex}`} className="grid grid-cols-1 gap-2 rounded border border-zinc-200 p-2">
                    <select
                      className="rounded border border-zinc-300 px-2 py-1 text-xs"
                      value={action.type}
                      onChange={(event) =>
                        onUpdateElement(selectedElement.id, (element) => ({
                          ...element,
                          behaviors: {
                            ...element.behaviors,
                            button: {
                              ...(element.behaviors.button ?? {
                                validateRequired: true,
                                validateDataTypes: true,
                                validateConditionalRules: true,
                                defaultAlert: {
                                  severity: "warning",
                                  title: "Validación incompleta",
                                  message: "Revisa los campos requeridos.",
                                },
                                validationTable: [],
                                actions: [],
                              }),
                              actions: (element.behaviors.button?.actions ?? []).map((row, index) =>
                                index === actionIndex
                                  ? {
                                      ...row,
                                      type: event.target.value as RuleActionType,
                                    }
                                  : row,
                              ),
                            },
                          },
                        }))
                      }
                    >
                      {ruleActionTypes.map((type) => (
                        <option key={type} value={type}>
                          {labelForActionType[type]}
                        </option>
                      ))}
                    </select>

                    {(action.type === "show" ||
                      action.type === "hide" ||
                      action.type === "enable" ||
                      action.type === "disable") && (
                      <select
                        className="rounded border border-zinc-300 px-2 py-1 text-xs"
                        value={action.targetElementId ?? ""}
                        onChange={(event) =>
                          onUpdateElement(selectedElement.id, (element) => ({
                            ...element,
                            behaviors: {
                              ...element.behaviors,
                              button: {
                                ...(element.behaviors.button ?? {
                                  validateRequired: true,
                                  validateDataTypes: true,
                                  validateConditionalRules: true,
                                  defaultAlert: {
                                    severity: "warning",
                                    title: "Validación incompleta",
                                    message: "Revisa los campos requeridos.",
                                  },
                                  validationTable: [],
                                  actions: [],
                                }),
                                actions: (element.behaviors.button?.actions ?? []).map((row, index) =>
                                  index === actionIndex
                                    ? {
                                        ...row,
                                        targetElementId: event.target.value,
                                      }
                                    : row,
                                ),
                              },
                            },
                          }))
                        }
                      >
                        <option value="">Select target element</option>
                        {activePage.elements.map((element) => (
                          <option key={element.id} value={element.id}>
                            {element.properties.label}
                          </option>
                        ))}
                      </select>
                    )}

                    {action.type === "navigate" && (
                      <select
                        className="rounded border border-zinc-300 px-2 py-1 text-xs"
                        value={action.targetPageId ?? ""}
                        onChange={(event) =>
                          onUpdateElement(selectedElement.id, (element) => ({
                            ...element,
                            behaviors: {
                              ...element.behaviors,
                              button: {
                                ...(element.behaviors.button ?? {
                                  validateRequired: true,
                                  validateDataTypes: true,
                                  validateConditionalRules: true,
                                  defaultAlert: {
                                    severity: "warning",
                                    title: "Validación incompleta",
                                    message: "Revisa los campos requeridos.",
                                  },
                                  validationTable: [],
                                  actions: [],
                                }),
                                actions: (element.behaviors.button?.actions ?? []).map((row, index) =>
                                  index === actionIndex
                                    ? {
                                        ...row,
                                        targetPageId: event.target.value,
                                      }
                                    : row,
                                ),
                              },
                            },
                          }))
                        }
                      >
                        <option value="">Select target page</option>
                        {pages.map((page) => (
                          <option key={page.id} value={page.id}>
                            {page.name}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}
      </div>
    </aside>
  );
};
