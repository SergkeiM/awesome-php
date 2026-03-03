import { produce } from "immer";
import type { Config, Conjunction, GroupNode, JsonTree, QueryNode, RuleNode, SanitizeResult, ValidationError } from "./types";

const createId = () => Math.random().toString(36).slice(2, 10);

export const createEmptyRule = (config: Config): RuleNode => {
  const fieldKey = Object.keys(config.fields)[0] ?? "";
  const field = config.fields[fieldKey];
  const operator = field?.defaultOperator ?? "equal";
  const cardinality = config.operators[operator]?.cardinality ?? 1;
  return {
    type: "rule",
    id: createId(),
    field: fieldKey,
    operator,
    value: new Array(cardinality).fill(null),
    valueSrc: new Array(cardinality).fill("value")
  };
};

export const createEmptyGroup = (): GroupNode => ({
  type: "group",
  id: createId(),
  conjunction: "AND",
  not: false,
  children: []
});

const visit = (group: GroupNode, cb: (node: QueryNode, parent: GroupNode | null, index: number) => boolean, parent: GroupNode | null = null): boolean => {
  for (let i = 0; i < group.children.length; i += 1) {
    const node = group.children[i]!;
    if (cb(node, parent ?? group, i)) {
      return true;
    }
    if (node.type === "group" && visit(node, cb, node)) {
      return true;
    }
  }
  return false;
};

const findGroup = (tree: JsonTree, groupId: string): GroupNode | null => {
  if (tree.id === groupId) {
    return tree;
  }
  let found: GroupNode | null = null;
  visit(tree, (node) => {
    if (node.type === "group" && node.id === groupId) {
      found = node;
      return true;
    }
    return false;
  });
  return found;
};

export const addRule = (tree: JsonTree, groupId: string, config: Config): JsonTree =>
  produce(tree, (draft) => {
    const group = findGroup(draft, groupId);
    if (!group) {
      return;
    }
    group.children.push(createEmptyRule(config));
  });

export const addGroup = (tree: JsonTree, groupId: string): JsonTree =>
  produce(tree, (draft) => {
    const group = findGroup(draft, groupId);
    if (!group) {
      return;
    }
    group.children.push(createEmptyGroup());
  });

export const removeNode = (tree: JsonTree, nodeId: string): JsonTree =>
  produce(tree, (draft) => {
    if (draft.id === nodeId) {
      return;
    }
    visit(draft, (_node, parent, index) => {
      if (parent?.children[index]?.id === nodeId) {
        parent.children.splice(index, 1);
        return true;
      }
      return false;
    });
  });

export const setConjunction = (tree: JsonTree, groupId: string, conjunction: Conjunction): JsonTree =>
  produce(tree, (draft) => {
    const group = findGroup(draft, groupId);
    if (group) {
      group.conjunction = conjunction;
    }
  });

export const toggleNot = (tree: JsonTree, groupId: string): JsonTree =>
  produce(tree, (draft) => {
    const group = findGroup(draft, groupId);
    if (group) {
      group.not = !group.not;
    }
  });

export const updateRule = (
  tree: JsonTree,
  nodeId: string,
  patch: Partial<Pick<RuleNode, "field" | "operator" | "value" | "valueSrc">>
): JsonTree =>
  produce(tree, (draft) => {
    visit(draft, (node) => {
      if (node.type === "rule" && node.id === nodeId) {
        Object.assign(node, patch);
        return true;
      }
      return false;
    });
  });

const takeNode = (tree: JsonTree, nodeId: string): QueryNode | null => {
  let taken: QueryNode | null = null;
  visit(tree, (_node, parent, index) => {
    const current = parent?.children[index];
    if (current?.id === nodeId && parent) {
      taken = current;
      parent.children.splice(index, 1);
      return true;
    }
    return false;
  });
  return taken;
};

export const moveNode = (tree: JsonTree, nodeId: string, targetGroupId: string, targetIndex?: number): JsonTree =>
  produce(tree, (draft) => {
    if (draft.id === nodeId) {
      return;
    }
    const node = takeNode(draft, nodeId);
    if (!node) {
      return;
    }
    const target = findGroup(draft, targetGroupId);
    if (!target) {
      return;
    }
    const index = targetIndex ?? target.children.length;
    target.children.splice(index, 0, node);
  });

const validateNode = (node: QueryNode, config: Config, path: string, errors: ValidationError[]): void => {
  if (node.type === "rule") {
    const field = config.fields[node.field];
    if (!field) {
      errors.push({ path, message: `Unknown field: ${node.field}` });
      return;
    }
    if (!field.operators.includes(node.operator)) {
      errors.push({ path, message: `Operator ${node.operator} is not allowed for field ${node.field}` });
    }
    const operator = config.operators[node.operator];
    if (operator && node.value.length !== operator.cardinality) {
      errors.push({ path, message: `Operator ${node.operator} expects ${operator.cardinality} value(s)` });
    }
  } else {
    node.children.forEach((child, index) => validateNode(child, config, `${path}.children[${index}]`, errors));
  }
};

export const validateTree = (tree: JsonTree, config: Config): ValidationError[] => {
  const errors: ValidationError[] = [];
  validateNode(tree, config, "root", errors);
  return errors;
};

export const checkTree = validateTree;

const sanitizeNode = (node: QueryNode, config: Config, errors: ValidationError[], warnings: ValidationError[], path: string): QueryNode | null => {
  if (node.type === "rule") {
    if (!config.fields[node.field]) {
      warnings.push({ path, message: `Removed unknown field ${node.field}` });
      return null;
    }
    const operator = config.operators[node.operator];
    if (!operator) {
      errors.push({ path, message: `Unknown operator ${node.operator}` });
      return null;
    }
    return {
      ...node,
      value: node.value.slice(0, operator.cardinality),
      valueSrc: node.valueSrc.slice(0, operator.cardinality)
    };
  }

  const children = node.children
    .map((child, index) => sanitizeNode(child, config, errors, warnings, `${path}.children[${index}]`))
    .filter((child): child is QueryNode => Boolean(child));

  return {
    ...node,
    children
  };
};

export const sanitizeTree = (tree: JsonTree, config: Config): SanitizeResult => {
  const errors: ValidationError[] = [];
  const warnings: ValidationError[] = [];
  const sanitized = sanitizeNode(tree, config, errors, warnings, "root");
  return {
    tree: (sanitized as JsonTree) ?? createEmptyGroup(),
    errors,
    warnings
  };
};
