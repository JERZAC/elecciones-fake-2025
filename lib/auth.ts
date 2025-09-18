export interface User {
  id: string
  username: string
  role: "admin" | "operator"
  isAuthenticated: boolean
}

export const ADMIN_PASSWORD = "admi"

export function authenticateUser(password: string): User | null {
  if (password === ADMIN_PASSWORD) {
    return {
      id: "1",
      username: "admin",
      role: "admin",
      isAuthenticated: true,
    }
  }
  return null
}

export function isAuthenticated(): boolean {
  if (typeof window === "undefined") return false
  return localStorage.getItem("electoral_auth") === "true"
}

export function login(password: string): boolean {
  const user = authenticateUser(password)
  if (user) {
    localStorage.setItem("electoral_auth", "true")
    localStorage.setItem("electoral_user", JSON.stringify(user))
    return true
  }
  return false
}

export function logout(): void {
  localStorage.removeItem("electoral_auth")
  localStorage.removeItem("electoral_user")
}

export function getCurrentUser(): User | null {
  if (typeof window === "undefined") return null
  const userStr = localStorage.getItem("electoral_user")
  return userStr ? JSON.parse(userStr) : null
}
