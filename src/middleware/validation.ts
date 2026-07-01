import { Request, Response, NextFunction } from 'express';

export const validateInput = (rules: any) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const errors: any = {};

    for (const [field, rule] of Object.entries(rules)) {
      const value = req.body[field];

      if ((rule as any).required && !value) {
        errors[field] = `${field} is required`;
        continue;
      }

      if (value) {
        if ((rule as any).type === 'email' && !isValidEmail(value)) {
          errors[field] = `${field} must be a valid email`;
        }

        if ((rule as any).type === 'password' && value.length < 6) {
          errors[field] = `${field} must be at least 6 characters`;
        }

        if ((rule as any).minLength && value.length < (rule as any).minLength) {
          errors[field] = `${field} must be at least ${(rule as any).minLength} characters`;
        }
      }
    }

    if (Object.keys(errors).length > 0) {
      return res.status(400).json({ errors });
    }

    next();
  };
};

const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};
