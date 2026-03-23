export const TEST_LOGIN_COOKIE = "pompora_test_login"
export const TEST_LOGIN_EMAIL = "test@pompora.local"
export const TEST_LOGIN_PASSWORD = "pompora-test"
export const TEST_LOGIN_NAME = "Alex"

let currentTestLoginPassword = TEST_LOGIN_PASSWORD

export function isTestLoginEnabled() {
  return process.env.NODE_ENV !== "production"
}

export function getCurrentTestLoginPassword() {
  return currentTestLoginPassword
}

export function setCurrentTestLoginPassword(password: string) {
  currentTestLoginPassword = password
}

export function isValidTestLogin(email: string, password: string) {
  return (
    isTestLoginEnabled() &&
    email.trim().toLowerCase() === TEST_LOGIN_EMAIL &&
    password === currentTestLoginPassword
  )
}

export function hasTestLoginCookieValue(value: string | undefined) {
  return isTestLoginEnabled() && value === TEST_LOGIN_EMAIL
}

export function createTestUser() {
  return {
    id: "test-user",
    email: TEST_LOGIN_EMAIL,
    name: TEST_LOGIN_NAME,
  }
}
