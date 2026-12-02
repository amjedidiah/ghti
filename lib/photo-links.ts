// Photos on the public pages (the team on the About page) are never uploads:
// the only file storage is the private documents bucket. A photo is either a
// file the developer adds to public/team/ (preferred: crm-world.org.ng can
// take over 10 seconds to send an image, longer than next/image waits) or a
// link to an image already on CRM's website. One place says which are
// allowed; next.config.ts uses the same rule for remote images.
// Dependency-free (next.config.ts imports it). Pure; tested.

export const PHOTO_HOST = "crm-world.org.ng";
export const PHOTO_PATH = "/wp-content/uploads/";

/** Where the site's own team photos live (public/team/). */
export const LOCAL_PHOTO_DIR = "/team/";

/**
 * One of the site's own photos (`/team/provost.webp`), or an https image link
 * in CRM's WordPress uploads, without a query or fragment.
 */
export function isPhotoLink(value: string): boolean {
  if (value.startsWith("/")) {
    return new RegExp(`^${LOCAL_PHOTO_DIR}[a-z0-9-]+\\.(webp|jpe?g|png)$`).test(value);
  }
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return false;
  }
  return (
    url.protocol === "https:" &&
    url.hostname === PHOTO_HOST &&
    url.port === "" &&
    url.username === "" &&
    url.password === "" &&
    url.search === "" &&
    url.hash === "" &&
    url.pathname.startsWith(PHOTO_PATH) &&
    /\.(jpe?g|png|webp)$/i.test(url.pathname)
  );
}
