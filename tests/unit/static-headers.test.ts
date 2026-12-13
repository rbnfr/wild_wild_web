import { describe, expect, it } from "vitest";
import { isPrivateDeployPath } from "../../scripts/deploy-files.mjs";
import {
  API_PRIVATE,
  buildCsp,
  buildHtaccess,
  cacheControl,
  HTML_LINK_HEADER,
  LEGACY_REDIRECTS,
  legacyRedirect,
  securityHeaders,
} from "../../scripts/static-headers.mjs";

describe("static headers", () => {
  const csp = buildCsp(new Set(["'sha256-b'", "'sha256-a'"]));

  it("builds a strict, deterministic CSP from script hashes", () => {
    expect(csp).toContain("script-src 'self' 'sha256-a' 'sha256-b'");
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).toContain("worker-src 'none'");
    expect(csp).toContain("img-src 'self' data:;");
    expect(csp).not.toMatch(/unsafe-(?:eval)|script-src[^;]*unsafe-inline/);
  });

  it("allows only the external origins it is given, each where it belongs", () => {
    expect(csp).toContain("connect-src 'self';");
    const withAnalytics = buildCsp(new Set(["'sha256-a'"]), {
      scriptOrigins: ["https://cloud.umami.is", "https://cloud.umami.is"],
      connectOrigins: ["https://gateway.umami.is"],
    });
    expect(withAnalytics).toContain(
      "script-src 'self' https://cloud.umami.is 'sha256-a'",
    );
    expect(withAnalytics).toContain(
      "connect-src 'self' https://gateway.umami.is;",
    );
    expect(() =>
      buildCsp([], { scriptOrigins: ["http://cloud.umami.is"] }),
    ).toThrow();
    expect(() =>
      buildCsp([], { connectOrigins: ["https://a.com; script-src *"] }),
    ).toThrow();
  });

  it("caches only hash-named assets as immutable", () => {
    expect(cacheControl("/_next/static/chunks/abc123.js")).toContain(
      "immutable",
    );
    expect(cacheControl("/images/generated/cover-0123456789ab-240.avif")).toBe(
      "public, max-age=31536000, immutable",
    );
    expect(cacheControl("/")).toBe("no-cache");
    expect(cacheControl("/index.html")).toBe("no-cache");
    expect(cacheControl("/images/mary_principal.jpg")).toBe("no-cache");
    expect(cacheControl("/images/photo.webp")).toBe("no-cache");
    expect(cacheControl("/static.js")).toBe("no-cache");
  });

  it("limits the .htaccess immutable rule to the hash-named folders", () => {
    const htaccess = buildHtaccess(csp);
    expect(htaccess).toContain(
      'immutable" "expr=%{REQUEST_URI} =~ m#^/(?:_next/static|images/generated)/#"',
    );
    expect(htaccess).toContain(
      '"no-cache" "expr=%{REQUEST_URI} !~ m#^/(?:_next/static|images/generated)/#"',
    );
  });

  it("writes every security header into .htaccess", () => {
    const htaccess = buildHtaccess(csp);
    for (const [name, value] of Object.entries(securityHeaders(csp)))
      expect(htaccess).toContain(`Header always set ${name} "${value}"`);
    expect(htaccess).toContain("Options -Indexes");
    expect(htaccess).toContain("RedirectMatch 404 ^/\\.(?!well-known/)");
    expect(htaccess).toContain("expr=%{HTTPS} == 'on'");
    expect(htaccess).toContain(`Header set Link "${HTML_LINK_HEADER}"`);
  });

  it("routes /api to the PHP front controller and hides its internals", () => {
    const htaccess = buildHtaccess(csp);
    expect(htaccess).toContain("RewriteRule ^api(?:/.*)?$ api/index.php [L]");
    expect(htaccess).toContain("RewriteRule ^api/index\\.php$ - [L]");
    expect(htaccess).toContain("RewriteCond %{HTTP_HOST} ^www\\.(.+)$ [NC]");
    expect(htaccess).toContain(
      "RewriteRule ^ https://%1%{REQUEST_URI} [R=301,L]",
    );
    // The host redirect runs before the API rewrite.
    expect(htaccess.indexOf("R=301")).toBeLessThan(
      htaccess.indexOf("api/index.php [L]"),
    );
    expect(htaccess).toContain(`RedirectMatch 404 ${API_PRIVATE}`);
    const internal = new RegExp(API_PRIVATE);
    for (const path of [
      "/api/lib/db.php",
      "/api/migrations/001_schema_version.sql",
      "/api/vendor/autoload.php",
      "/api/vendor",
    ])
      expect(path).toMatch(internal);
    for (const path of ["/api/me", "/api/auth/login", "/api/library"])
      expect(path).not.toMatch(internal);
  });

  it("keeps secrets, sources and PHP dev tools out of the deployment", () => {
    for (const path of [
      ".env.local",
      "src/app/page.tsx",
      "api/tests/AuthTest.php",
      "api/config.php",
      "api/composer.json",
      "api/phpunit.xml",
      "api/vendor/phpunit/phpunit/src/Framework/TestCase.php",
      "api/vendor-prod/autoload.php",
    ])
      expect(isPrivateDeployPath(path), path).toBe(true);
    for (const path of [
      "api/index.php",
      "api/lib/db.php",
      "api/vendor/autoload.php",
      "api/vendor/phpmailer/phpmailer/src/PHPMailer.php",
      "es/index.html",
    ])
      expect(isPrivateDeployPath(path), path).toBe(false);
  });

  it("moves pre-language URLs permanently to their Spanish page", () => {
    expect(legacyRedirect("/aviso-legal")).toBe("/es/aviso-legal/");
    expect(legacyRedirect("/privacidad/")).toBe("/es/privacidad/");
    expect(legacyRedirect("/es/cookies/")).toBeUndefined();
    expect(legacyRedirect("/")).toBeUndefined();
    const htaccess = buildHtaccess(csp);
    for (const [from, to] of Object.entries(LEGACY_REDIRECTS))
      expect(htaccess).toContain(
        `RedirectMatch 301 ^${from.slice(0, -1)}/?$ ${to}`,
      );
  });
});
