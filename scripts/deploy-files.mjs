// Files every export must contain before it is packaged or published.
// Pages live under a language prefix ("/" only redirects to one of them);
// tests/unit/git-deploy.test.ts checks this list against src/i18n/routes.ts.
export const REQUIRED_DEPLOY_FILES = [
  "index.html",
  ".htaccess",
  "404.html",
  "es/index.html",
  "es/aviso-legal/index.html",
  "es/privacidad/index.html",
  "es/cookies/index.html",
  "en/index.html",
  "en/legal-notice/index.html",
  "en/privacy/index.html",
  "en/cookies/index.html",
  "es/cuenta/index.html",
  "es/verificar/index.html",
  "es/recuperar/index.html",
  "es/mascota/index.html",
  "en/account/index.html",
  "en/verify/index.html",
  "en/reset/index.html",
  "en/pet/index.html",
  "robots.txt",
  "sitemap.xml",
  // Accounts and pet API (PHP). vendor is the --no-dev install (vendor-prod).
  "api/index.php",
  "api/lib/bootstrap.php",
  "api/vendor/autoload.php",
];

// Paths that must never reach the web root: secrets, sources, tooling, and
// any PHP development dependency (PHPUnit has had remotely exploitable bugs).
// "src" folders are allowed only inside Composer packages, which use them.
export function isPrivateDeployPath(name) {
  const path = name.replaceAll("\\", "/");
  if (
    /(^|\/)(?:\.env[^/]*|\.git|node_modules|docs|\.docs|CVs)(?:\/|$)/i.test(
      path,
    )
  )
    return true;
  if (/(^|\/)src(?:\/|$)/i.test(path) && !path.startsWith("api/vendor/"))
    return true;
  return (
    /^api\/(?:tests|vendor-prod)(?:\/|$)/.test(path) ||
    /^api\/(?:config\.php|config\.example\.php|phpunit\.xml[^/]*|composer\.(?:json|lock)|\.gitignore)$/.test(
      path,
    ) ||
    /^api\/vendor\/(?:phpunit|sebastian|myclabs|nikic|phar-io|theseer|staabm)(?:\/|$)/.test(
      path,
    )
  );
}
