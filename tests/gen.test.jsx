import { expect, test } from "vitest"
import { gen } from "../src/helpers"

test("Is the garbage within expected parameters", () => {
  expect(gen("garbage", 1)).toBeTypeOf("string")
  expect(gen("garbage", 1).length).toBeLessThan(14)
})

test("Is timeStamp within expected parameters", () => {
  expect(gen("timeStamp")).toBeTypeOf("string")
  expect(gen("timeStamp").length).toBe(24)
})
