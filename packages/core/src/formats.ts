import type { JsonTree, QueryNode, RuleNode } from "./types";

const opMap: Record<string, string> = {
  equal: "==",
  not_equal: "!=",
  less: "<",
  greater: ">"
};

const ruleToJsonLogic = (rule: RuleNode): Record<string, unknown> => {
  const op = opMap[rule.operator] ?? "==";
  return { [op]: [{ var: rule.field }, rule.value[0] ?? null] };
};

const nodeToJsonLogic = (node: QueryNode): Record<string, unknown> => {
  if (node.type === "rule") {
    return ruleToJsonLogic(node);
  }
  const key = node.conjunction === "AND" ? "and" : "or";
  const children = node.children.map(nodeToJsonLogic);
  const base = { [key]: children };
  return node.not ? { "!": base } : base;
};

export const jsonLogicFormat = (tree: JsonTree): Record<string, unknown> => nodeToJsonLogic(tree);

const ruleToMongo = (rule: RuleNode): Record<string, unknown> => {
  const value = rule.value[0] ?? null;
  switch (rule.operator) {
    case "equal":
      return { [rule.field]: value };
    case "not_equal":
      return { [rule.field]: { $ne: value } };
    case "less":
      return { [rule.field]: { $lt: value } };
    case "greater":
      return { [rule.field]: { $gt: value } };
    default:
      return { [rule.field]: value };
  }
};

const nodeToMongo = (node: QueryNode): Record<string, unknown> => {
  if (node.type === "rule") {
    return ruleToMongo(node);
  }
  const op = node.conjunction === "AND" ? "$and" : "$or";
  const children = node.children.map(nodeToMongo);
  const query = { [op]: children };
  return node.not ? { $nor: [query] } : query;
};

export const mongodbFormat = (tree: JsonTree): Record<string, unknown> => nodeToMongo(tree);

export const spelFormat = (tree: JsonTree): string => JSON.stringify(jsonLogicFormat(tree));
