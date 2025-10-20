import * as jwt from "jsonwebtoken"
import * as bcrypt from "bcryptjs"

const JWT_SECRET = process.env.JWT_SECRET || "seu-secret-aqui"
const JWT_EXPIRY = "7d"

export interface TokenPayload {
  id: string
  email: string
  tipo: string
}

export function generateToken(payload: TokenPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRY })
}

export function verifyToken(token: string): TokenPayload | null {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as TokenPayload
    return decoded
  } catch (error) {
    return null
  }
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10)
}

export async function comparePassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash)
}

export function getTokenFromHeader(authHeader: string | null): string | null {
  if (!authHeader) return null
  const parts = authHeader.split(" ")
  if (parts.length === 2 && parts[0] === "Bearer") {
    return parts[1]
  }
  return null
}
