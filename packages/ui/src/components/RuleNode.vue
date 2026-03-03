<template>
  <div class="vaqb-rule">
    <select :value="rule.field" @change="onFieldChange">
      <option v-for="(field, key) in config.fields" :key="key" :value="key">{{ field.label }}</option>
    </select>

    <select :value="rule.operator" @change="onOperatorChange">
      <option v-for="operator in availableOperators" :key="operator" :value="operator">
        {{ config.operators[operator]?.label ?? operator }}
      </option>
    </select>

    <input
      v-if="widgetType === 'text' || widgetType === 'date' || widgetType === 'time'"
      :type="widgetType === 'text' ? 'text' : widgetType"
      :value="String(rule.value[0] ?? '')"
      @input="onValueInput"
    />
    <input v-else-if="widgetType === 'number'" type="number" :value="String(rule.value[0] ?? '')" @input="onNumberInput" />
    <select v-else-if="widgetType === 'select'" :value="String(rule.value[0] ?? '')" @change="onSelectInput">
      <option value="">--</option>
      <option v-for="(label, key) in listValues" :key="key" :value="key">{{ label }}</option>
    </select>

    <button type="button" @click="actions.onRemoveNode(rule.id)">{{ config.i18n.remove }}</button>
  </div>
</template>

<script setup lang="ts">
import { computed, inject } from "vue";
import type { Rule } from "@vue-awesome-query-builder/core";
import { actionsKey, configKey } from "../context";

const props = defineProps<{ rule: Rule }>();

const config = inject(configKey);
const actions = inject(actionsKey);
if (!config || !actions) {
  throw new Error("Query context is missing");
}

const fieldConfig = computed(() => config.fields[props.rule.field]);
const availableOperators = computed(() => fieldConfig.value?.operators ?? []);
const widgetType = computed(() => fieldConfig.value?.widget ?? fieldConfig.value?.type ?? "text");
const listValues = computed(() => fieldConfig.value?.listValues ?? {});

const onFieldChange = (event: Event): void => {
  const field = (event.target as HTMLSelectElement).value;
  const nextField = config.fields[field];
  actions.onUpdateRule(props.rule.id, {
    field,
    operator: nextField?.defaultOperator ?? "equal",
    value: [null],
    valueSrc: ["value"]
  });
};

const onOperatorChange = (event: Event): void => {
  actions.onUpdateRule(props.rule.id, { operator: (event.target as HTMLSelectElement).value });
};

const onValueInput = (event: Event): void => {
  actions.onUpdateRule(props.rule.id, { value: [(event.target as HTMLInputElement).value] });
};

const onNumberInput = (event: Event): void => {
  const raw = (event.target as HTMLInputElement).value;
  actions.onUpdateRule(props.rule.id, { value: [raw === "" ? null : Number(raw)] });
};

const onSelectInput = (event: Event): void => {
  actions.onUpdateRule(props.rule.id, { value: [(event.target as HTMLSelectElement).value] });
};
</script>
