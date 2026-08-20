import jwt from 'jsonwebtoken'

export const generateAccessToken = (payload: any) => {
    return jwt.sign(payload, process.env.ACCESS_TOKEN as string, { expiresIn: '15m' })
}

export const generateRefreshToken = (payload: any) => {
    return jwt.sign(payload, process.env.REFRESH_TOKEN as string, { expiresIn: '7d' })
}

export const generateTokens = (payload: any) => {
    const accessToken = generateAccessToken(payload)
    const refreshToken = generateRefreshToken(payload)
    return { accessToken, refreshToken }
}