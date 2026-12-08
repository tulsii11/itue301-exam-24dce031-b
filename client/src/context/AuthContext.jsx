import { useState } from 'react'
import { AuthContext } from './useAuth'

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState({
    customer: null,
    token: null,
    role: null,
  })

  const login = (authPayload, tokenArg, roleArg) => {
    if (!authPayload) return

    if (typeof authPayload === 'object' && 'token' in authPayload) {
      const resolvedRole =
        authPayload.role ?? authPayload.customer?.role ?? 'customer'
      setAuth({
        customer: authPayload.customer ?? null,
        token: authPayload.token ?? null,
        role: resolvedRole,
      })
      return
    }

    setAuth({
      customer: authPayload,
      token: tokenArg ?? null,
      role: roleArg ?? authPayload?.role ?? 'customer',
    })
  }

  const logout = () => {
    setAuth({
      customer: null,
      token: null,
      role: null,
    })
  }

  return (
    <AuthContext.Provider
      value={{
        customer: auth.customer,
        token: auth.token,
        role: auth.role,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
