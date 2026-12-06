# AgarwalDial — Local Retail Directory & Business Websites

## Deploy to GitHub Pages

This project is pre-configured to deploy the demo (and live Google Sheets + Firestore stores) as a static site on GitHub Pages:

1. Push this repository to GitHub on the `main` branch.
2. In your GitHub repository, open **Settings → Pages**.
3. Under **Build and deployment → Source**, select **GitHub Actions**.
4. The workflow in `.github/workflows/deploy.yml` runs automatically on push to `main` (or manually via the **Actions** tab), builds `dist/` with `npm run build:gh-pages`, and publishes it to `https://<username>.github.io/<repo-name>/`.

### Optional: Enable Admin Sign-In on your GitHub Pages URL
- Open **Firebase Console → Authentication → Settings → Authorized domains** and add `<username>.github.io`.
- All 5 preloaded demo retail stores and their WhatsApp inquiry flows work immediately on GitHub Pages without extra configuration.
