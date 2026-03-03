import { CoreConfig, type Config } from "@vue-awesome-query-builder/core";

export const BasicConfig: Config = {
  ...CoreConfig,
  fields: {
    age: { label: "Age", type: "number", operators: ["equal", "greater", "less"], defaultOperator: "equal", widget: "number" },
    firstName: { label: "First name", type: "text", operators: ["equal", "not_equal"], defaultOperator: "equal", widget: "text" },
    color: {
      label: "Color",
      type: "select",
      operators: ["equal", "not_equal"],
      defaultOperator: "equal",
      listValues: { red: "Red", blue: "Blue", green: "Green" },
      widget: "select"
    }
  }
};
