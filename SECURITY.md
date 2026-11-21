# Security Policy

Security and user privacy are core requirements for YOMIKURA (読み蔵). This repository is in early planning; no production release is supported yet.

## Supported Versions

| Version | Supported |
| --- | --- |
| Unreleased development | Best-effort review only |
| Public production releases | None yet |

Support status and patch policy will be updated before the first public release.

## Reporting a Vulnerability

Please do not open a public GitHub issue, discussion, or pull request containing a vulnerability, exploit proof, access token, password, or private user data.

Use the repository's **Security → Report a vulnerability** flow if private vulnerability reporting is enabled. If that option is unavailable, contact the maintainer through their GitHub profile to arrange a private channel before sharing technical details. No public security-reporting email is currently designated.

Include a concise description, affected version or commit, impact, and safe steps to reproduce, without sharing real user data. The maintainer will review reports privately and coordinate fixes and disclosure. A formal response-time SLA is not yet established.

## Security Standards Planned

- Verified authentication and protected sessions, including OAuth token verification
- Role-based authorization and server-side ownership checks for Admin, Author, and Reader actions
- Input validation, CSRF protection where applicable, and safe HTML/content handling
- Database Row Level Security (RLS) and least-privilege credentials
- Private secrets in environment variables, never committed to Git
- Upload file-type/size restrictions, private media access controls, and abuse prevention
- Dependency auditing, automated CI checks, and security regression tests
- Comment moderation, reporting, and rate limiting
- No secrets, copyrighted source files, or personal information copied from reference repositories without authorization

## Security Scope

This policy governs YOMIKURA source code. External dependencies and hosting services have separate security policies. Security controls listed as *planned* are not yet implemented or independently tested.
