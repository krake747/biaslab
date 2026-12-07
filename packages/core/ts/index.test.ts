import { expect, it } from "vitest";
import { double } from "./index.js";

it("doubles through the Gleam wrapper", () => {
    expect(double(21)).toBe(42);
});
