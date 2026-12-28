import assert from "node:assert/strict";
import { before, test } from "node:test";
import sharp from "sharp";
import {
  albumPhotoResponse,
  type PhotoSource,
  type StoredPhoto,
} from "./photo-response.ts";
import { photoUrl, photoVersion } from "./photo-variants.ts";

const PATH = "cards/7/front/processed/a.jpg";
let scan: ArrayBuffer;

async function jpeg(width: number, height: number, orientation?: number) {
  const image = sharp({
    create: { width, height, channels: 3, background: "#d4551a" },
  }).jpeg();
  const bytes = await (
    orientation ? image.withMetadata({ orientation }) : image
  ).toBuffer();
  return new Uint8Array(bytes).buffer;
}

before(async () => {
  scan = await jpeg(1600, 2200);
});

function source(
  photo: StoredPhoto | null,
  bytes = scan,
  servedEtag = photo?.etag ?? null,
): PhotoSource & { loads: number } {
  return {
    loads: 0,
    async find() {
      return photo;
    },
    async load() {
      this.loads += 1;
      return { bytes, etag: servedEtag };
    },
  };
}

function get(url: string, from: PhotoSource, card = "7", side = "front") {
  return albumPhotoResponse(
    new Request(`https://dingeman.com${url}`),
    card,
    side,
    from,
  );
}

test("the address changes when a photo is overwritten under the same path", () => {
  assert.notEqual(photoVersion(PATH, '"aaa"'), photoVersion(PATH, '"bbb"'));
  assert.equal(photoVersion(PATH, '"aaa"'), photoVersion(PATH, 'W/"aaa"'));
});

test("a current address sends every pixel of the scan and can be kept", async () => {
  const from = source({ path: PATH, etag: '"aaa"' });
  const response = await get(
    photoUrl(7, "front", photoVersion(PATH, '"aaa"'), "avif"),
    from,
  );
  assert.equal(response.status, 200);
  assert.equal(
    response.headers.get("cache-control"),
    "public, max-age=31536000, immutable",
  );
  assert.ok(response.headers.get("vercel-cdn-cache-control"));
  const image = await sharp(await response.arrayBuffer()).metadata();
  assert.equal(response.headers.get("content-type"), "image/avif");
  assert.deepEqual([image.width, image.height], [1600, 2200]);
});

test("an old or unversioned address goes to the current photo and is not kept", async () => {
  const from = source({ path: PATH, etag: '"bbb"' });
  const current = photoVersion(PATH, '"bbb"');
  const old = photoUrl(7, "front", photoVersion(PATH, '"aaa"'), "avif");
  for (const [url, format] of [
    [old, "avif"],
    ["/tigervaultalbum/photo/7/front", "webp"],
    [`/tigervaultalbum/photo/7/front?v=${current}&f=png`, "webp"],
    [`/tigervaultalbum/photo/7/front?v=${current}&w=400`, "webp"],
  ] as const) {
    const response = await get(url, from);
    assert.equal(response.status, 307);
    assert.equal(response.headers.get("cache-control"), "no-store");
    assert.equal(
      response.headers.get("location"),
      photoUrl(7, "front", current, format),
    );
  }
  assert.equal(from.loads, 0);
});

test("bytes that do not match the address are never kept", async () => {
  const url = photoUrl(7, "front", photoVersion(PATH, '"bbb"'), "avif");
  const stale = await get(
    url,
    source({ path: PATH, etag: '"bbb"' }, scan, '"aaa"'),
  );
  assert.equal(stale.status, 200);
  assert.equal(stale.headers.get("cache-control"), "no-store");
  assert.equal(stale.headers.get("vercel-cdn-cache-control"), null);

  const unknown = await get(
    photoUrl(7, "front", photoVersion(PATH, null), "avif"),
    source({ path: PATH, etag: null }),
  );
  assert.equal(unknown.headers.get("cache-control"), "no-store");
});

test("camera orientation is applied without changing the pixel count", async () => {
  const response = await get(
    photoUrl(7, "front", photoVersion(PATH, '"aaa"'), "avif"),
    source({ path: PATH, etag: '"aaa"' }, await jpeg(700, 500, 6)),
  );
  const image = await sharp(await response.arrayBuffer()).metadata();
  assert.deepEqual([image.width, image.height], [500, 700]);
});

test("missing, invalid and unreadable photos are not kept", async () => {
  const url = photoUrl(7, "front", photoVersion(PATH, '"aaa"'), "avif");
  const photo = { path: PATH, etag: '"aaa"' };
  const broken = new TextEncoder().encode("not a photo").buffer as ArrayBuffer;
  const cases: [Promise<Response>, number][] = [
    [get(url, source(null)), 404],
    [get(url, source(photo), "x"), 404],
    [get(url, source(photo), "7", "original"), 404],
    [get(url, source(photo, broken)), 502],
    [get(url, { ...source(photo), load: async () => null }), 502],
  ];
  for (const [pending, status] of cases) {
    const response = await pending;
    assert.equal(response.status, status);
    assert.equal(response.headers.get("cache-control"), "no-store");
  }
});

test("a browser without AVIF gets the same pixels as WebP", async () => {
  const response = await get(
    photoUrl(7, "front", photoVersion(PATH, '"aaa"'), "webp"),
    source({ path: PATH, etag: '"aaa"' }),
  );
  const image = await sharp(await response.arrayBuffer()).metadata();
  assert.equal(response.headers.get("content-type"), "image/webp");
  assert.equal(image.format, "webp");
  assert.deepEqual([image.width, image.height], [1600, 2200]);
});
