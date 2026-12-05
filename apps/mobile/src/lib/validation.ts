/**
 * Re-export commonly used Zod schemas from @drivetn/types
 * This validates that monorepo integration works correctly
 */
export {
  loginSchema,
  signupSchema,
  emailOtpVerifySchema,
  forgotPasswordSchema,
  resetPasswordSchema,
} from '@drivetn/types';

export type { LoginInput, SignupInput } from '@drivetn/types';
