<template>
  <div class="vaqb-query">
    <Builder :tree="safeTree" />
  </div>
</template>

<script setup lang="ts">
import { computed, provide } from "vue";
import { createEmptyGroup, type Config, type JsonTree } from "@vue-awesome-query-builder/core";
import Builder from "./Builder.vue";
import { useQueryBuilder } from "../composables/useQueryBuilder";
import { actionsKey, configKey } from "../context";

const props = withDefaults(
  defineProps<{
    modelValue?: JsonTree;
    config: Config;
  }>(),
  {
    modelValue: () => createEmptyGroup()
  }
);

const emit = defineEmits<{
  "update:modelValue": [JsonTree];
  change: [JsonTree];
}>();

const safeTree = computed(() => props.modelValue ?? createEmptyGroup());

const actions = useQueryBuilder(safeTree, props.config, (nextTree) => {
  emit("update:modelValue", nextTree);
  emit("change", nextTree);
});

provide(configKey, props.config);
provide(actionsKey, actions);
</script>
