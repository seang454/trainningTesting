// Validation schemas and TypeScript types for the auth feature.
// Example: define registerSchema and loginSchema (e.g. with Zod).

export interface RegisterInput {
  email: string;
  password: string;
}

export interface LoginInput {
  email: string;
  password: string;
}
