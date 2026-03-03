# Vue Awesome Query Builder (Vue 3 + TypeScript)

A Vue-native monorepo rewrite inspired by `ukrbublik/react-awesome-query-builder`, split into framework-agnostic core logic, Vue UI components, and SQL import utilities.

## Workspace packages

- `@vue-awesome-query-builder/core` - pure TypeScript query model, immutable tree operations, validation, sanitize, import/export helpers.
- `@vue-awesome-query-builder/ui` - Vue 3 Composition API components (`Query`, `Builder`) with basic widgets and CSS.
- `@vue-awesome-query-builder/sql` - SQL import utility (`SqlUtils.loadFromSql`) backed by `node-sql-parser`.
- `@vue-awesome-query-builder/sandbox` - Vite demo app.

## Install

```bash
pnpm install
```

## Build & test

```bash
pnpm build
pnpm test
```

## Vue usage

```vue
<script setup lang="ts">
import { ref } from "vue";
import { createEmptyGroup, type JsonTree } from "@vue-awesome-query-builder/core";
import { Query, BasicConfig } from "@vue-awesome-query-builder/ui";
import "@vue-awesome-query-builder/ui/css/styles.css";

const tree = ref<JsonTree>(createEmptyGroup());
</script>

<template>
  <Query v-model="tree" :config="BasicConfig" />
</template>
```

## SQL import usage

```ts
import { BasicConfig } from "@vue-awesome-query-builder/ui";
import { SqlUtils } from "@vue-awesome-query-builder/sql";

const result = SqlUtils.loadFromSql("SELECT * FROM users WHERE age > 21", BasicConfig);
console.log(result.tree, result.errors, result.warnings);
```
