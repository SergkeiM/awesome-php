export type Conjunction = "AND" | "OR";

export type ValueSource = "value" | "field";

export type JsonValue = string | number | boolean | null;

export interface RuleNode {
  type: "rule";
  id: string;
  field: string;
  operator: string;
  value: JsonValue[];
  valueSrc: ValueSource[];
}

export interface GroupNode {
  type: "group";
  id: string;
  conjunction: Conjunction;
  not: boolean;
  children: QueryNode[];
}

export type QueryNode = RuleNode | GroupNode;
export type JsonTree = GroupNode;

export interface WidgetConfig {
  type: "text" | "number" | "select" | "multiselect" | "date" | "time";
  valueSources: ValueSource[];
}

export interface OperatorConfig {
  label: string;
  cardinality: number;
  valueSources: ValueSource[];
}

export interface FieldConfig {
  label: string;
  type: "text" | "number" | "select" | "date" | "time";
  operators: string[];
  defaultOperator: string;
  listValues?: Record<string, string>;
  widget?: string;
}

export interface Config {
  conjunctions: Record<Conjunction, { label: string }>;
  operators: Record<string, OperatorConfig>;
  widgets: Record<string, WidgetConfig>;
  fields: Record<string, FieldConfig>;
  settings: {
    maxNesting: number;
    locale: string;
  };
  i18n: Record<string, string>;
}

export interface ValidationError {
  path: string;
  message: string;
}

export interface SanitizeResult {
  tree: JsonTree;
  errors: ValidationError[];
  warnings: ValidationError[];
}
