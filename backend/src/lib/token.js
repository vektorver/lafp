import jwt from 'jsonwebtoken';
import { config } from '../config.js';

export function signUserToken(user) {
  return jwt.sign({ sub: user.id }, config.jwtSecret, { expiresIn: config.jwtTtl });
}

export function verifyUserToken(token) {
  return jwt.verify(token, config.jwtSecret);
}
