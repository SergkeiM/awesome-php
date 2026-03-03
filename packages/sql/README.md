# @vue-awesome-query-builder/sql

SQL import helpers for Vue Awesome Query Builder.

## API

```ts
import { SqlUtils } from "@vue-awesome-query-builder/sql";

const { tree, errors, warnings } = SqlUtils.loadFromSql(sqlText, config);
```

Supports basic `SELECT ... WHERE` parsing and converts SQL AST predicates into query tree nodes. Unsupported SQL constructs are returned as warnings.
