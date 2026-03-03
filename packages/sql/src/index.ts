import { Parser } from "node-sql-parser";
import { createEmptyGroup, type Config, type JsonTree, type Rule, type ValidationError } from "@vue-awesome-query-builder/core";

interface SqlLoadResult {
  tree: JsonTree;
  errors: ValidationError[];
  warnings: ValidationError[];
}

const parser = new Parser();

const toRule = (left: any, operator: string, right: any): Rule | null => {
  if (left?.type !== "column_ref") {
    return null;
  }
  const opMap: Record<string, string> = {
    "=": "equal",
    "!=": "not_equal",
    "<": "less",
    ">": "greater"
  };
  const mapped = opMap[operator.toLowerCase()] ?? opMap[operator] ?? "equal";
  const value = right?.value ?? null;
  return {
    type: "rule",
    id: Math.random().toString(36).slice(2, 10),
    field: left.column,
    operator: mapped,
    value: [value],
    valueSrc: ["value"]
  };
};

const parseWhere = (where: any, warnings: ValidationError[]): any => {
  if (!where) {
    return createEmptyGroup();
  }
  if (where.type === "binary_expr" && (where.operator === "AND" || where.operator === "OR")) {
    const left = parseWhere(where.left, warnings);
    const right = parseWhere(where.right, warnings);
    return {
      type: "group",
      id: Math.random().toString(36).slice(2, 10),
      conjunction: where.operator,
      not: false,
      children: [left, right].flatMap((node) => (node?.type === "group" && node.conjunction === where.operator ? node.children : [node])).filter(Boolean)
    };
  }
  if (where.type === "binary_expr") {
    const rule = toRule(where.left, where.operator, where.right);
    if (rule) {
      return rule;
    }
  }
  warnings.push({ path: "root", message: `Unsupported SQL node type ${where.type ?? "unknown"}` });
  return null;
};

const ensureGroup = (node: any): JsonTree => {
  if (node?.type === "group") {
    return node;
  }
  const root = createEmptyGroup();
  if (node) {
    root.children.push(node);
  }
  return root;
};

export const loadFromSql = (sql: string, _config: Config): SqlLoadResult => {
  const errors: ValidationError[] = [];
  const warnings: ValidationError[] = [];

  try {
    const ast = parser.astify(sql) as any;
    const stmt = Array.isArray(ast) ? ast[0] : ast;
    if (!stmt || stmt.type !== "select") {
      errors.push({ path: "root", message: "Only SELECT statements are supported" });
      return { tree: createEmptyGroup(), errors, warnings };
    }

    const rootNode = parseWhere(stmt.where, warnings);
    return {
      tree: ensureGroup(rootNode),
      errors,
      warnings
    };
  } catch (error) {
    errors.push({ path: "root", message: (error as Error).message });
    return { tree: createEmptyGroup(), errors, warnings };
  }
};

export const SqlUtils = {
  loadFromSql
};
