<template>
  <div class="vaqb-builder">
    <GroupNode :group="tree" :is-root="true" />
  </div>
</template>

<script setup lang="ts">
import type { JsonTree } from "@vue-awesome-query-builder/core";
import GroupNode from "./GroupNode.vue";

defineProps<{ tree: JsonTree }>();
</script>
