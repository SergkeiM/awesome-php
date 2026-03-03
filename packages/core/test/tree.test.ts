import { describe, expect, it } from "vitest";
import { CoreConfig, Utils, createEmptyGroup, type Config } from "../src";

const config: Config = {
  ...CoreConfig,
  fields: {
    age: { label: "Age", type: "number", operators: ["equal", "greater", "less"], defaultOperator: "equal" },
    name: { label: "Name", type: "text", operators: ["equal", "not_equal"], defaultOperator: "equal" }
  }
};

describe("tree operations", () => {
  it("adds and removes rules", () => {
    const root = createEmptyGroup();
    const withRule = Utils.addRule(root, root.id, config);
    expect(withRule.children).toHaveLength(1);
    const ruleId = withRule.children[0]!.id;
    const removed = Utils.removeNode(withRule, ruleId);
    expect(removed.children).toHaveLength(0);
  });

  it("moves node between groups", () => {
    let tree = createEmptyGroup();
    tree = Utils.addGroup(tree, tree.id);
    tree = Utils.addRule(tree, tree.id, config);
    const childGroup = tree.children.find((c) => c.type === "group");
    const rule = tree.children.find((c) => c.type === "rule");
    expect(childGroup && rule).toBeTruthy();
    const moved = Utils.moveNode(tree, rule!.id, childGroup!.id);
    const target = moved.children.find((c) => c.type === "group");
    expect(target?.type).toBe("group");
    expect((target as any).children).toHaveLength(1);
  });

  it("sanitizes invalid rule", () => {
    const tree = {
      ...createEmptyGroup(),
      children: [
        {
          type: "rule" as const,
          id: "r1",
          field: "unknown",
          operator: "equal",
          value: [1],
          valueSrc: ["value" as const]
        }
      ]
    };
    const result = Utils.sanitizeTree(tree, config);
    expect(result.tree.children).toHaveLength(0);
    expect(result.warnings).toHaveLength(1);
  });
});
