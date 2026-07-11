import z from 'zod';

const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{7,}$/;

export const signupSchema = z.object({
  workspaceName: z.string().trim().min(1, 'Workspace name is required.'),
  email: z.email('Please use a valid email').trim(),
  password: z
    .string()
    .regex(
      PASSWORD_REGEX,
      'Password must be at least 7 characters and include upper and lowercase letters and a number.',
    ),
});

export const signinSchema = z.object({
  email: z.email('Please use a valid email').trim(),
  password: z.string().min(1, 'Password is required.'),
});
