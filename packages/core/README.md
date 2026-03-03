# @vue-awesome-query-builder/core

Framework-agnostic query engine:

- JSON-serializable query tree model (`group` / `rule`).
- Immutable update semantics via `immer`.
- Tree operations: add/remove/update/move/group toggles.
- Validation and sanitize helpers.
- Import/export helpers (`jsonLogicFormat`, `mongodbFormat`, `loadFromJsonLogic`, etc).

## API

```ts
import { CoreConfig, Utils, createEmptyGroup } from "@vue-awesome-query-builder/core";
```

## Node safety

No DOM dependencies; suitable for server-side execution.
