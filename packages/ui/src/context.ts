import type { InjectionKey } from "vue";
import type { Config } from "@vue-awesome-query-builder/core";
import type { BuilderActions } from "./composables/useQueryBuilder";

export const configKey: InjectionKey<Config> = Symbol("query-builder-config");
export const actionsKey: InjectionKey<BuilderActions> = Symbol("query-builder-actions");
