import type { Config } from "./types";

export const CoreConfig: Config = {
  conjunctions: {
    AND: { label: "And" },
    OR: { label: "Or" }
  },
  operators: {
    equal: { label: "=", cardinality: 1, valueSources: ["value", "field"] },
    not_equal: { label: "!=", cardinality: 1, valueSources: ["value", "field"] },
    less: { label: "<", cardinality: 1, valueSources: ["value", "field"] },
    greater: { label: ">", cardinality: 1, valueSources: ["value", "field"] },
    between: { label: "between", cardinality: 2, valueSources: ["value"] },
    in: { label: "in", cardinality: 1, valueSources: ["value"] }
  },
  widgets: {
    text: { type: "text", valueSources: ["value", "field"] },
    number: { type: "number", valueSources: ["value", "field"] },
    select: { type: "select", valueSources: ["value", "field"] },
    multiselect: { type: "multiselect", valueSources: ["value"] },
    date: { type: "date", valueSources: ["value"] },
    time: { type: "time", valueSources: ["value"] }
  },
  fields: {},
  settings: {
    maxNesting: 8,
    locale: "en"
  },
  i18n: {
    addRule: "Add rule",
    addGroup: "Add group",
    remove: "Remove",
    not: "Not"
  }
};
