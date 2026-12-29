import { createHash, randomBytes } from 'node:crypto';

export const sha256 = (v: string) =>
  createHash('sha256').update(v).digest('hex');
export const nouveauJeton = () => randomBytes(32).toString('hex');
export const empreinte = (motDePasseHash: string) =>
  sha256(motDePasseHash).slice(0, 16);
