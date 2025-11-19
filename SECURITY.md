# Security Guidelines

## Environment Variables

**NEVER commit `.env` files to git!**

### Frontend (.env)
- Copy `.env.example` to `.env`
- Contains only the backend API URL
- Safe for local development

### Backend (backend/.env)
- Copy `backend/.env.example` to `backend/.env`
- Contains sensitive information:
  - Database credentials
  - JWT secrets
  - OAuth client secrets
- **CRITICAL**: Never commit this file!

## JWT Secrets

Generate strong secrets for production:

```bash
# Generate JWT secret
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"

# Generate refresh token secret
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

Use different secrets for:
- `JWT_SECRET` (access tokens)
- `REFRESH_TOKEN_SECRET` (refresh tokens)

## Database Security

### Development
- Use strong PostgreSQL passwords
- Limit database access to localhost
- Don't use default credentials

### Production
- Use managed database service (AWS RDS, Google Cloud SQL, etc.)
- Enable SSL/TLS for database connections
- Implement connection pooling limits
- Set up regular backups
- Use environment-specific credentials
- Enable database audit logging

## API Security

### Authentication
- ✅ JWT tokens with 15-minute expiry
- ✅ Refresh tokens with 30-day expiry
- ✅ Bcrypt password hashing (10 rounds)
- ✅ HTTP-only cookies for refresh tokens (recommended for production)

### CORS
- Configure `FRONTEND_URL` in backend `.env`
- Restrict to your actual domain in production
- Never use `*` wildcard in production

### Rate Limiting
Consider adding rate limiting for production:
- Login attempts: 5 per 15 minutes
- Registration: 3 per hour
- API requests: 100 per minute

### Input Validation
- ✅ Express Validator on all inputs
- ✅ Parameterized SQL queries (prevents SQL injection)
- ✅ Password strength requirements

## Production Deployment

### Required Changes
1. Set `NODE_ENV=production`
2. Use strong, random JWT secrets (64+ characters)
3. Enable HTTPS (use Let's Encrypt)
4. Set secure CORS origins
5. Use production database credentials
6. Enable helmet security headers
7. Implement rate limiting
8. Set up logging and monitoring
9. Configure firewall rules
10. Regular security updates

### Environment Variables Checklist

**Frontend:**
- [ ] `VITE_API_URL` points to production API

**Backend:**
- [ ] `NODE_ENV=production`
- [ ] Strong `JWT_SECRET` (64+ chars)
- [ ] Strong `REFRESH_TOKEN_SECRET` (64+ chars)
- [ ] Production database credentials
- [ ] Correct `FRONTEND_URL`
- [ ] Google OAuth credentials (if using)

## Sensitive Data

### Never Commit
- ❌ `.env` files
- ❌ Database credentials
- ❌ API keys
- ❌ OAuth client secrets
- ❌ JWT secrets
- ❌ Private keys
- ❌ User data

### Safe to Commit
- ✅ `.env.example` files
- ✅ Source code
- ✅ Database schemas (without data)
- ✅ Documentation
- ✅ Configuration templates

## Reporting Security Issues

If you discover a security vulnerability:
1. **DO NOT** create a public GitHub issue
2. Email the maintainer privately
3. Provide detailed information about the vulnerability
4. Allow time for a fix before public disclosure

## Security Best Practices

1. **Passwords**
   - Minimum 8 characters
   - Require uppercase, lowercase, and numbers
   - Consider adding special characters
   - Implement password history

2. **Sessions**
   - Automatic token refresh
   - Logout invalidates refresh tokens
   - Clean up expired sessions regularly

3. **Database**
   - Each user gets isolated database
   - No cross-user data access possible
   - Parameterized queries prevent SQL injection

4. **API**
   - All routes except auth require JWT
   - Token verification on every request
   - Automatic database switching per user

5. **Error Handling**
   - Don't expose internal errors to clients
   - Log errors server-side
   - Generic error messages in production

## Multi-Tenant Security

This app uses database-per-tenant architecture:

- ✅ Complete data isolation
- ✅ No shared tables between users
- ✅ Database access controlled by master DB
- ✅ User cannot access other databases

Each user database is named `budget_user_N` where N is the user ID.

## Audit Trail

Consider adding for production:
- User action logging
- Database access logs
- Failed login attempts
- Password change history
- API request logging

## Regular Maintenance

- [ ] Update dependencies regularly
- [ ] Review security advisories
- [ ] Rotate JWT secrets periodically
- [ ] Clean up old sessions
- [ ] Monitor unusual activity
- [ ] Backup databases regularly
- [ ] Test disaster recovery

---

**Remember: Security is a continuous process, not a one-time setup!**
