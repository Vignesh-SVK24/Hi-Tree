# Security Policy

## Reporting a Vulnerability
If you discover a security or privacy issue in this static site, please report it responsibly through the repository's GitHub **Security Advisories** (*Security → Advisories → Report a vulnerability*) or by opening a minimal issue without publishing exploit details or sensitive data.

## Safe Dependency Updates
1. Inspect updates before applying:
   ```bash
   npm audit
   npm outdated
   ```
2. Apply non-breaking patches first (`npm audit fix`). Avoid `npm audit fix --force` unless breaking changes are reviewed and tested.
3. Verify the build and site locally before publishing:
   ```bash
   npm run typecheck
   npm run build
   npm run preview
   ```

## Rolling Back a Release
This site is a static bundle deployed to the `gh-pages` branch. To roll back a bad release:
1. Identify the last known-good commit on `gh-pages` (`git log origin/gh-pages --oneline`).
2. Restore that commit to `gh-pages` or re-build from the last known-good commit on `main` and push to `gh-pages`.
3. Verify the live site at `https://vignesh-svk24.github.io/Hi-Tree/` loads without console or CSP errors.

## Incident Response (Compromised Account or Site)
1. **Revoke access immediately**: Rotate GitHub passwords, revoke all personal access tokens, SSH keys, and OAuth/GitHub App sessions, and verify 2FA is enabled.
2. **Audit repository & branches**: Check `git log` on both `main` and `gh-pages`, `.github/workflows/`, and repository collaborators/deploy keys for unauthorized changes.
3. **Restore clean state**: Revert any unauthorized commits on `main`, rebuild `dist/` from a verified clean commit, and redeploy `gh-pages`.
4. **Notify affected parties**: If unauthorized content was served, inform site maintainers/administrators and review GitHub audit logs.
