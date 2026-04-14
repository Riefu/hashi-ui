/**
 * Regression test for ConsulTopbar region change (PR #425, commit 8944658).
 *
 * The bug: handleChangeRegion dispatched { type: SET_CONSUL_REGION }
 * but the reducer listens for { type: CONSUL_SET_REGION }.
 * The mismatched constant meant region changes were silently ignored.
 *
 * This test reads the ConsulTopbar source and verifies that it imports
 * and dispatches the correct CONSUL_SET_REGION constant, ensuring the
 * bug cannot regress without a full React/Redux render setup.
 */

const fs = require("fs")
const path = require("path")

const TOPBAR_PATH = path.resolve(__dirname, "..", "ConsulTopbar.js")
const source = fs.readFileSync(TOPBAR_PATH, "utf8")

describe("ConsulTopbar region change action type", () => {
  it("should import CONSUL_SET_REGION from the event module", () => {
    expect(source).toMatch(/import\s+\{[^}]*CONSUL_SET_REGION[^}]*\}\s+from/)
  })

  it("should dispatch CONSUL_SET_REGION in handleChangeRegion", () => {
    // Extract the handleChangeRegion method body
    const handleChangeRegionMatch = source.match(/handleChangeRegion[\s\S]*?dispatch\(\{[\s\S]*?type:\s*(\w+)/)
    expect(handleChangeRegionMatch).not.toBeNull()

    const dispatchedType = handleChangeRegionMatch[1]
    expect(dispatchedType).toBe("CONSUL_SET_REGION")
  })

  it("should NOT use the incorrect SET_CONSUL_REGION constant anywhere", () => {
    // The buggy code used SET_CONSUL_REGION which doesn't exist as a constant.
    // Ensure this typo never appears in the source.
    expect(source).not.toMatch(/\bSET_CONSUL_REGION\b/)
  })
})
