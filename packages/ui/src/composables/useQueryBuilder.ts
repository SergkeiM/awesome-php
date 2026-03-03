import { computed, type Ref } from "vue";
import {
  Utils,
  createEmptyGroup,
  type Config,
  type Conjunction,
  type Group,
  type JsonTree,
  type Rule
} from "@vue-awesome-query-builder/core";

export const useQueryBuilder = (tree: Ref<JsonTree | undefined>, config: Config, emit: (tree: JsonTree) => void) => {
  const currentTree = computed(() => tree.value ?? createEmptyGroup());

  const onAddRule = (groupId: string): void => emit(Utils.addRule(currentTree.value, groupId, config));
  const onAddGroup = (groupId: string): void => emit(Utils.addGroup(currentTree.value, groupId));
  const onRemoveNode = (nodeId: string): void => emit(Utils.removeNode(currentTree.value, nodeId));
  const onMoveNode = (nodeId: string, groupId: string, targetIndex?: number): void =>
    emit(Utils.moveNode(currentTree.value, nodeId, groupId, targetIndex));
  const onToggleNot = (groupId: string): void => emit(Utils.toggleNot(currentTree.value, groupId));
  const onSetConjunction = (groupId: string, conjunction: Conjunction): void => emit(Utils.setConjunction(currentTree.value, groupId, conjunction));
  const onUpdateRule = (ruleId: string, patch: Partial<Pick<Rule, "field" | "operator" | "value" | "valueSrc">>): void =>
    emit(Utils.updateRule(currentTree.value, ruleId, patch));

  return {
    currentTree,
    onAddRule,
    onAddGroup,
    onRemoveNode,
    onMoveNode,
    onToggleNot,
    onSetConjunction,
    onUpdateRule
  };
};

export interface BuilderActions {
  onAddRule: (groupId: string) => void;
  onAddGroup: (groupId: string) => void;
  onRemoveNode: (nodeId: string) => void;
  onMoveNode: (nodeId: string, groupId: string, targetIndex?: number) => void;
  onToggleNot: (groupId: string) => void;
  onSetConjunction: (groupId: string, conjunction: Conjunction) => void;
  onUpdateRule: (ruleId: string, patch: Partial<Pick<Rule, "field" | "operator" | "value" | "valueSrc">>) => void;
}

export type TreeGroup = Group;
