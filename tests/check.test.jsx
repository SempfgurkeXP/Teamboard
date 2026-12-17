import { expect, test } from "vitest"
import { check } from "../src/helpers"

test("Check if something is an array", () => {
  expect(check("isArray", [1, 2])).toBe(true)
  expect(check("isArray", "1, 2")).toBe(false)
})

test("Check if two inputs are identical", () => {
  expect(check("isIdentical", "test", "test")).toBe(true)
  expect(check("isIdentical", "test", "Test")).toBe(false)
  expect(check("isIdentical", [1, 2], [1, 2])).toBe(true)
  expect(check("isIdentical", [1, 2], [2, 1])).toBe(false)
})

test("Check if something is a number", () => {
  expect(check("isNumber", 1)).toBe(true)
  expect(check("isNumber", "1")).toBe(true)
  expect(check("isNumber", "A")).toBe(false)
})
