import { describe, expect, test } from "bun:test";

import { isPhotoLink } from "@/lib/photo-links";

describe("isPhotoLink", () => {
  test("accepts images in CRM's WordPress uploads", () => {
    expect(isPhotoLink("https://crm-world.org.ng/wp-content/uploads/2024/08/portrait.png")).toBe(
      true,
    );
    expect(isPhotoLink("https://crm-world.org.ng/wp-content/uploads/a/b.JPG")).toBe(true);
    expect(isPhotoLink("https://crm-world.org.ng/wp-content/uploads/a/b.webp")).toBe(true);
  });

  test("accepts the site's own team photos, and nothing else on the site", () => {
    expect(isPhotoLink("/team/provost.webp")).toBe(true);
    expect(isPhotoLink("/team/dean-2.jpg")).toBe(true);
    for (const path of [
      "/team/../brand/ghti-crest.svg",
      "/team/provost.webp?x=1",
      "/team/Provost Photo.webp",
      "/team/sub/provost.webp",
      "/brand/crm-logo.png",
      "//evil.example/team/a.png",
      "/team/provost.svg",
    ]) {
      expect(isPhotoLink(path)).toBe(false);
    }
  });

  test("refuses other hosts, schemes, paths, queries and file types", () => {
    for (const link of [
      "http://crm-world.org.ng/wp-content/uploads/a.png",
      "https://evil.example/wp-content/uploads/a.png",
      "https://crm-world.org.ng.evil.example/wp-content/uploads/a.png",
      "https://user@crm-world.org.ng/wp-content/uploads/a.png",
      "https://crm-world.org.ng:8443/wp-content/uploads/a.png",
      "https://crm-world.org.ng/about/a.png",
      "https://crm-world.org.ng/wp-content/uploads/a.png?w=100",
      "https://crm-world.org.ng/wp-content/uploads/a.png#x",
      "https://crm-world.org.ng/wp-content/uploads/a.svg",
      "https://crm-world.org.ng/wp-content/uploads/../../wp-admin/a.png",
      "not a link",
      "",
    ]) {
      expect(isPhotoLink(link)).toBe(false);
    }
  });
});
