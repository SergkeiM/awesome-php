import { createEmptyGroup } from "./tree";
import type { Config, GroupNode, JsonTree, QueryNode, RuleNode, ValidationError } from "./types";

interface LoadResult {
  tree: JsonTree;
  errors: ValidationError[];
  warnings: ValidationError[];
}

const makeRule = (field: string, operator: string, value: unknown): RuleNode => ({
  type: "rule",
  id: Math.random().toString(36).slice(2, 10),
  field,
  operator,
  value: [value as string | number | boolean | null],
  valueSrc: ["value"]
});

const parseJsonLogic = (logic: Record<string, unknown>): QueryNode | null => {
  if (logic.and && Array.isArray(logic.and)) {
    return {
      type: "group",
      id: Math.random().toString(36).slice(2, 10),
      conjunction: "AND",
      not: false,
      children: logic.and.map((child) => parseJsonLogic(child as Record<string, unknown>)).filter((child): child is QueryNode => Boolean(child))
    };
  }
  if (logic.or && Array.isArray(logic.or)) {
    return {
      type: "group",
      id: Math.random().toString(36).slice(2, 10),
      conjunction: "OR",
      not: false,
      children: logic.or.map((child) => parseJsonLogic(child as Record<string, unknown>)).filter((child): child is QueryNode => Boolean(child))
    };
  }
  for (const [op, args] of Object.entries(logic)) {
    if (["==", "!=", "<", ">"].includes(op) && Array.isArray(args) && args.length === 2) {
      const fieldArg = args[0] as { var?: string };
      const field = fieldArg?.var;
      if (!field) {
        continue;
      }
      const operatorMap: Record<string, string> = { "==": "equal", "!=": "not_equal", "<": "less", ">": "greater" };
      return makeRule(field, operatorMap[op]!, args[1]);
    }
  }
  return null;
};

export const loadFromJsonLogic = (logic: Record<string, unknown>, _config: Config): LoadResult => {
  const node = parseJsonLogic(logic);
  if (!node) {
    return {
      tree: createEmptyGroup(),
      errors: [{ path: "root", message: "Unable to parse JsonLogic" }],
      warnings: []
    };
  }

  const tree: GroupNode = node.type === "group" ? node : { ...createEmptyGroup(), children: [node] };
  return { tree, errors: [], warnings: [] };
};
