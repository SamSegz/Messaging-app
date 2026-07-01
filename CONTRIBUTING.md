# Contributing to Messaging App

## Getting Started

1. Fork the repository
2. Clone your fork: `git clone https://github.com/your-username/Messaging-app.git`
3. Navigate to directory: `cd Messaging-app`
4. Install dependencies: `npm install`
5. Create a feature branch: `git checkout -b feature/your-feature`
6. Set up environment: `cp .env.example .env`
7. Update `.env` with your Supabase credentials

## Code Style

- Use TypeScript for all new code
- Follow ESLint rules: `npm run lint`
- Format code with Prettier: `npm run format`
- Run type checks: `npm run type-check`
- No console.log() - use logger instead

## Development Workflow

1. **Setup**
   ```bash
   npm install
   npm run build  # Verify it compiles
   ```

2. **Development**
   ```bash
   npm run dev    # Start dev server with hot reload
   ```

3. **Before Commit**
   ```bash
   npm run format      # Format code
   npm run lint        # Check linting
   npm run type-check  # Verify types
   npm run build       # Final build check
   ```

4. **Submit**
   - Push to your fork
   - Create Pull Request with description
   - Ensure all checks pass

## Adding New Features

### New API Endpoint

1. **Create Route Handler**
   ```typescript
   // src/routes/newFeatureRoutes.ts
   import { Router, Request, Response } from 'express';
   import * as supabaseService from '../services/supabaseService';
   import { authMiddleware } from '../middleware/auth';
   import { logger } from '../utils/logger';

   export const newFeatureRoutes = Router();
   newFeatureRoutes.use(authMiddleware);

   newFeatureRoutes.get('/', async (req: Request, res: Response) => {
     try {
       // Implementation
     } catch (error) {
       logger.error('Error:', error);
       res.status(500).json({ error: 'Failed' });
     }
   });
   ```

2. **Add Supabase Operations**
   ```typescript
   // Add to src/services/supabaseService.ts
   export const newOperation = async (data: any) => {
     const { data: result, error } = await supabase
       .from('table')
       .select('*');
     if (error) throw error;
     return result;
   };
   ```

3. **Register Route**
   ```typescript
   // In src/index.ts
   import { newFeatureRoutes } from './routes/newFeatureRoutes';
   app.use('/api/new-feature', newFeatureRoutes);
   ```

4. **Update Documentation**
   - Add endpoint to README.md
   - Include request/response examples
   - Document parameters and requirements

### New Socket.IO Event

1. **Add Handler**
   ```typescript
   // In src/socket/socketHandlers.ts
   socket.on('event:name', async (data: any) => {
     try {
       // Validation and processing
       const result = await supabaseService.operation(data);
       socket.emit('event:response', result);
     } catch (error) {
       logger.error('Socket error:', error);
       socket.emit('event:error', { message: 'Failed' });
     }
   });
   ```

2. **Update README**
   - Add to Socket.IO Events section
   - Document payload format
   - Include example usage

### Database Changes

1. **Update Schema**
   ```sql
   -- Add to sql/schema.sql
   CREATE TABLE new_table (
     id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
     user_id UUID NOT NULL REFERENCES users(id),
     -- columns
     created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
   );
   ```

2. **Add Indexes**
   ```sql
   CREATE INDEX idx_new_table_user_id ON new_table(user_id);
   ```

3. **Add RLS Policies**
   ```sql
   ALTER TABLE new_table ENABLE ROW LEVEL SECURITY;
   CREATE POLICY "Users can view own records"
     ON new_table FOR SELECT USING (auth.uid() = user_id);
   ```

4. **Document Changes**
   - Update README.md Database Schema section
   - Include migration instructions
   - Note any breaking changes

## Code Guidelines

### TypeScript
- Always use types (avoid `any`)
- Export types and interfaces
- Use discriminated unions for complex types

### Error Handling
- Wrap async operations in try-catch
- Log errors with context
- Return meaningful error messages
- Use appropriate HTTP status codes

### Functions
- Keep functions under 50 lines
- Single responsibility principle
- Document complex logic
- Add JSDoc for public functions

### Naming Conventions
- camelCase for functions/variables
- PascalCase for classes/interfaces
- UPPER_CASE for constants
- Descriptive names (avoid `x`, `tmp`)

### Comments
```typescript
// Use for single line explanations
/* Use for multi-line
   complex explanations */

/**
 * JSDoc for public functions
 * @param {string} email - User email
 * @returns {Promise<User>} User object
 */
```

## Commit Messages

Use clear, descriptive conventional commits:

```
feat: Add message search functionality
fix: Correct notification timestamp issue
docs: Update API documentation
refactor: Simplify message validation
test: Add unit tests for auth
chore: Update dependencies
perf: Optimize notification queries
style: Format code with prettier
```

## Testing

### Manual Testing
1. Use Thunder Client, Postman, or curl for HTTP endpoints
2. Use WebSocket client for Socket.IO events
3. Test with various data inputs
4. Check error handling

### Checklist Before PR
- [ ] Code builds without errors
- [ ] All types check out
- [ ] Linting passes
- [ ] Code formatted with prettier
- [ ] Tested manual scenarios
- [ ] Logged important operations
- [ ] Error messages are helpful
- [ ] No console.log() statements
- [ ] README updated if needed

## Issue Reporting

When reporting issues, include:

```markdown
## Description
Brief description of the issue

## Steps to Reproduce
1. Step one
2. Step two
3. Step three

## Expected Behavior
What should happen

## Actual Behavior
What actually happened

## Error Message/Log
```
error stack trace
```

## Environment
- OS: Windows/Mac/Linux
- Node Version: v18.x
- npm Version: 9.x
```

## Feature Requests

Describe the feature and use cases:

```markdown
## Feature Description
Clear description of the feature

## Motivation
Why is this useful?

## Potential Implementation
Suggestions if you have any

## Examples
How would users interact with this?
```

## Questions?

- Check existing issues/discussions
- Ask in GitHub Discussions
- Create an issue with [QUESTION] prefix
- Email: samstackcloud@gmail.com (for urgent matters)

## License

By contributing, you agree your code will be licensed under MIT.

## Code of Conduct

- Be respectful and inclusive
- Constructive feedback only
- No harassment or discrimination
- Report issues to maintainers

Thank you for contributing! 🚀
