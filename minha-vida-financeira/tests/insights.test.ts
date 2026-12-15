import { describe, it, expect } from "vitest";
import { findWaste } from "../src/lib/insights";

describe("desperdícios", () => {
  it("detecta gasto maior que renda e orçamento estourado", () => {
    const r = findWaste(
      [
        { type: "INCOME", kind: "FIXED", description: "Salário", category: "Salário", amount: 3000 },
        { type: "EXPENSE", kind: "FIXED", description: "Aluguel", category: "Moradia", amount: 1500 },
        { type: "EXPENSE", kind: "VARIABLE", description: "iFood", category: "Delivery e restaurantes", amount: 900 },
        { type: "EXPENSE", kind: "VARIABLE", description: "Juros", category: "Dívidas e juros", amount: 800 },
      ],
      { "Delivery e restaurantes": 300 },
    );
    const titles = r.map((i) => i.title).join("|");
    expect(titles).toContain("gastou mais do que ganhou");
    expect(titles).toContain("Orçamento estourado em Delivery");
    expect(titles).toContain("juros");
    expect(r[0].level).toBe("alta");
  });
  it("não acusa nada num mês saudável", () => {
    expect(findWaste([{ type: "INCOME", kind: "FIXED", description: "S", category: "Salário", amount: 5000 }, { type: "EXPENSE", kind: "FIXED", description: "A", category: "Moradia", amount: 1500 }])).toEqual([]);
  });
});
