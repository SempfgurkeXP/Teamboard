import { expect, test } from "vitest"
import { format, gen } from "../src/helpers"

test("Capitalizes first letter", () => {
  expect(format("capitalize", "test")).toBe("Test")
  expect(format("capitalize", "Test")).toBe("Test")
})

test("Are timeStamps within expected parameters", () => {
  expect(format("timeStamp", gen("timeStamp"))).toBeTypeOf("string")
  expect(format("timeStamp", gen("timeStamp")).length).toBe(16)
})
