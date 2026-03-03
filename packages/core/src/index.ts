export { CoreConfig } from "./config";
export type {
  Config,
  Conjunction,
  FieldConfig,
  GroupNode as Group,
  JsonTree,
  OperatorConfig,
  QueryNode,
  RuleNode as Rule,
  SanitizeResult,
  ValidationError,
  ValueSource,
  WidgetConfig
} from "./types";
export {
  addGroup,
  addRule,
  checkTree,
  createEmptyGroup,
  createEmptyRule,
  moveNode,
  removeNode,
  sanitizeTree,
  setConjunction,
  toggleNot,
  updateRule,
  validateTree
} from "./tree";
export { jsonLogicFormat, mongodbFormat, spelFormat } from "./formats";
export { loadFromJsonLogic } from "./imports";

import {
  addGroup,
  addRule,
  checkTree,
  moveNode,
  removeNode,
  sanitizeTree,
  setConjunction,
  toggleNot,
  updateRule,
  validateTree
} from "./tree";
import { jsonLogicFormat, mongodbFormat, spelFormat } from "./formats";
import { loadFromJsonLogic } from "./imports";

export const Utils = {
  addGroup,
  addRule,
  removeNode,
  moveNode,
  setConjunction,
  toggleNot,
  updateRule,
  validateTree,
  checkTree,
  sanitizeTree,
  jsonLogicFormat,
  mongodbFormat,
  spelFormat,
  loadFromJsonLogic
};
