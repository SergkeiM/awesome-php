<template>
  <main>
    <h1>Vue Awesome Query Builder Sandbox</h1>
    <Query v-model="tree" :config="config" />
    <h2>JSON Tree</h2>
    <pre>{{ prettyTree }}</pre>
  </main>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import { createEmptyGroup, type JsonTree } from "@vue-awesome-query-builder/core";
import { BasicConfig, Query } from "@vue-awesome-query-builder/ui";
import "@vue-awesome-query-builder/ui/css/styles.css";

const config = BasicConfig;
const tree = ref<JsonTree>(createEmptyGroup());
const prettyTree = computed(() => JSON.stringify(tree.value, null, 2));
</script>
