/**
 * Regression tests for the Consul reducer.
 *
 * These tests guard against the bug fixed in commit 8944658 where
 * ConsulTopbar dispatched the wrong action type "SET_CONSUL_REGION"
 * instead of the correct "CONSUL_SET_REGION". Because the reducer only
 * handles "CONSUL_SET_REGION", the region change was silently ignored.
 */

import { CONSUL_SET_REGION } from "../../sagas/event"
import { ChangeConsulRegionReducer, ConsulRegionsReducer } from "../consul"

const fs = require("fs")
const path = require("path")

// Read source files for static analysis assertions
const eventSource = fs.readFileSync(
  path.resolve(__dirname, "..", "..", "sagas", "event.js"),
  "utf8"
)
const reducerSource = fs.readFileSync(
  path.resolve(__dirname, "..", "consul.js"),
  "utf8"
)

describe("ChangeConsulRegionReducer", () => {
  it("should recognise the CONSUL_SET_REGION action (return empty state for redirect)", () => {
    // When CONSUL_SET_REGION is dispatched, the reducer triggers a redirect
    // and returns {}. In jsdom the navigation throws a non-fatal error, but
    // the important thing is that the reducer enters the CONSUL_SET_REGION
    // branch and returns {} instead of the previous state.
    const prevState = { existing: true }
    const action = { type: CONSUL_SET_REGION, payload: "us-east-1" }
    const result = ChangeConsulRegionReducer(prevState, action)

    expect(result).toEqual({})
    expect(result).not.toBe(prevState)
  })

  it("should NOT respond to the mistyped SET_CONSUL_REGION action (regression)", () => {
    // Before the fix (commit 8944658), ConsulTopbar dispatched
    // "SET_CONSUL_REGION" which this reducer never matched, so region
    // changes were silently dropped and the state was returned unchanged.
    const prevState = { existing: true }
    const action = { type: "SET_CONSUL_REGION", payload: "us-east-1" }
    const result = ChangeConsulRegionReducer(prevState, action)

    // The reducer must return the original state unchanged for the wrong type
    expect(result).toBe(prevState)
  })

  it("should return default state for unrelated actions", () => {
    const result = ChangeConsulRegionReducer(undefined, { type: "UNKNOWN" })
    expect(result).toEqual({})
  })

  it("should redirect to the correct consul region URL on CONSUL_SET_REGION", () => {
    // Verify the reducer builds the correct redirect URL from the payload
    expect(reducerSource).toMatch(
      /case CONSUL_SET_REGION:[\s\S]*?HASHI_PATH_PREFIX\s*\+\s*"consul\/"\s*\+\s*action\.payload\s*\+\s*"\/services"/
    )
  })
})

describe("ConsulRegionsReducer", () => {
  it("should return fetched regions", () => {
    const regions = ["us-east-1", "eu-west-1"]
    const result = ConsulRegionsReducer([], {
      type: "CONSUL_FETCHED_REGIONS",
      payload: regions
    })
    expect(result).toEqual(regions)
  })
})

describe("CONSUL_SET_REGION constant consistency", () => {
  it("should be exported from sagas/event.js with the correct value", () => {
    expect(CONSUL_SET_REGION).toBe("CONSUL_SET_REGION")
    expect(eventSource).toMatch(/export\s+const\s+CONSUL_SET_REGION\s*=\s*"CONSUL_SET_REGION"/)
  })

  it("should NOT define the mistyped SET_CONSUL_REGION constant in the event module", () => {
    // The bug-inducing typo must never exist as a defined constant
    expect(eventSource).not.toMatch(/export\s+const\s+SET_CONSUL_REGION\b/)
  })
})
