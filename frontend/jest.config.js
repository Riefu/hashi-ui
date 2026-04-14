module.exports = {
  testMatch: ["**/__tests__/**/*.test.js"],
  transform: {
    "^.+\\.jsx?$": "babel-jest"
  },
  transformIgnorePatterns: ["/node_modules/"],
  moduleNameMapper: {
    "\\.(css|scss)$": "<rootDir>/src/__mocks__/styleMock.js"
  },
  globals: {
    HASHI_PATH_PREFIX: "/",
    NOMAD_ENABLED: false,
    CONSUL_ENABLED: true,
    HASHI_ENDPOINT_PORT: 3000
  }
}
