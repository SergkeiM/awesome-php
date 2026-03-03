<template>
  <div class="vaqb-group" @dragover.prevent @drop="onDrop">
    <div class="vaqb-group-header">
      <label>
        <input type="checkbox" :checked="group.not" @change="actions.onToggleNot(group.id)" />
        {{ config.i18n.not }}
      </label>
      <select :value="group.conjunction" @change="onConjunctionChange">
        <option value="AND">{{ config.conjunctions.AND.label }}</option>
        <option value="OR">{{ config.conjunctions.OR.label }}</option>
      </select>
      <button type="button" @click="actions.onAddRule(group.id)">{{ config.i18n.addRule }}</button>
      <button type="button" @click="actions.onAddGroup(group.id)">{{ config.i18n.addGroup }}</button>
      <button v-if="!isRoot" type="button" @click="actions.onRemoveNode(group.id)">{{ config.i18n.remove }}</button>
    </div>

    <div class="vaqb-group-children">
      <div v-for="(child, index) in group.children" :key="child.id" class="vaqb-node" draggable="true" @dragstart="onDragStart(child.id)">
        <RuleNode v-if="child.type === 'rule'" :rule="child" />
        <GroupNode v-else :group="child" :is-root="false" />
        <span class="vaqb-drop-hint" @dragover.prevent @drop.stop="onDropAt(index)"> </span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { inject } from "vue";
import type { Conjunction, Group } from "@vue-awesome-query-builder/core";
import RuleNode from "./RuleNode.vue";
import { actionsKey, configKey } from "../context";

const props = defineProps<{ group: Group; isRoot: boolean }>();

const config = inject(configKey);
const actions = inject(actionsKey);

if (!config || !actions) {
  throw new Error("Query context is missing");
}

const onConjunctionChange = (event: Event): void => {
  const value = (event.target as HTMLSelectElement).value as Conjunction;
  actions.onSetConjunction(props.group.id, value);
};

const onDragStart = (id: string) => (event: DragEvent): void => {
  event.dataTransfer?.setData("text/plain", id);
};

const onDrop = (event: DragEvent): void => {
  const nodeId = event.dataTransfer?.getData("text/plain");
  if (nodeId) {
    actions.onMoveNode(nodeId, props.group.id);
  }
};

const onDropAt = (index: number) => (event: DragEvent): void => {
  const nodeId = event.dataTransfer?.getData("text/plain");
  if (nodeId) {
    actions.onMoveNode(nodeId, props.group.id, index);
  }
};
</script>
