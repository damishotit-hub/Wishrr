import { after, before, describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

// Opt-in live regression tests: use two disposable accounts, never real members.
// Run with WISHR_SECURITY_OWNER_SESSION and WISHR_SECURITY_VIEWER_SESSION.
const ownerFile = process.env["WISHR_SECURITY_OWNER_SESSION"];
const viewerFile = process.env["WISHR_SECURITY_VIEWER_SESSION"];

describe("live database and storage access", { skip: !ownerFile || !viewerFile }, () => {
  let base = "";
  let key = "";
  let owner = { user_id: "", access_token: "" };
  let viewer = { user_id: "", access_token: "" };
  const wishes: string[] = [];
  const files = new Map<string, string[]>();
  let giveawayId = "";
  let activeImage = "";
  let draftImage = "";
  let orphanImage = "";
  let giveawayImage = "";
  let currentAvatar = "";
  let oldAvatar = "";
  let activeVideo = "";
  let draftVideo = "";
  let orphanVideo = "";
  let audio = "";

  async function request(path: string, token: string | null, method = "GET", body?: unknown) {
    return fetch(`${base}${path}`, {
      method,
      headers: {
        apikey: key,
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        "Content-Type": "application/json",
        Prefer: "return=representation",
      },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
  }

  async function upload(bucket: string, extension: string, contentType: string) {
    const path = `${owner.user_id}/${crypto.randomUUID()}.${extension}`;
    files.set(bucket, [...(files.get(bucket) ?? []), path]);
    const response = await fetch(`${base}/storage/v1/object/${bucket}/${path}`, {
      method: "POST",
      headers: { apikey: key, Authorization: `Bearer ${owner.access_token}`, "Content-Type": contentType },
      body: new Uint8Array([0, 1, 2, 3]),
    });
    assert.equal(response.ok, true, `fixture upload failed: ${response.status}`);
    return path;
  }

  async function sign(bucket: string, path: string, token: string | null) {
    const response = await request(`/storage/v1/object/sign/${bucket}/${path}`, token, "POST", { expiresIn: 300 });
    return response;
  }

  async function imageReference(path: string) {
    const response = await sign("wish-images", path, owner.access_token);
    assert.equal(response.ok, true);
    const data = await response.json() as { signedURL?: string };
    assert.ok(data.signedURL);
    return `${base}/storage/v1${data.signedURL}`;
  }

  async function insertWish(status: "active" | "draft", image: string, video: string) {
    const id = crypto.randomUUID();
    wishes.push(id);
    const response = await request("/rest/v1/wishes", owner.access_token, "POST", {
      id, user_id: owner.user_id, title: "Temporary access regression fixture",
      description: "Temporary security verification; removed after the check.",
      category: "other", goal_amount: 1000, creator_display_name: "Access test",
      status, image_url: await imageReference(image),
      video_path: video, video_duration_seconds: 1,
    });
    assert.equal(response.ok, true, `wish fixture failed: ${response.status}`);
    const update = await request("/rest/v1/wish_updates", owner.access_token, "POST", {
      wish_id: id, author_id: owner.user_id, body: "Temporary security update",
    });
    assert.equal(update.ok, true, `update fixture failed: ${update.status}`);
    return id;
  }

  before(async () => {
    if (!ownerFile || !viewerFile) return;
    const env = Object.fromEntries(readFileSync(".env", "utf8").split("\n").map((line) => {
      const separator = line.indexOf("=");
      return [line.slice(0, separator), line.slice(separator + 1).replace(/^['"]|['"]$/g, "")];
    }));
    base = env["VITE_SUPABASE_URL"] ?? "";
    key = env["VITE_SUPABASE_PUBLISHABLE_KEY"] ?? "";
    assert.ok(base && key, "Missing browser database configuration");
    owner = JSON.parse(readFileSync(ownerFile, "utf8"));
    viewer = JSON.parse(readFileSync(viewerFile, "utf8"));
    assert.notEqual(owner.user_id, viewer.user_id);
    activeImage = await upload("wish-images", "png", "image/png");
    draftImage = await upload("wish-images", "png", "image/png");
    orphanImage = await upload("wish-images", "png", "image/png");
    giveawayImage = await upload("wish-images", "png", "image/png");
    currentAvatar = await upload("profile-avatars", "png", "image/png");
    oldAvatar = await upload("profile-avatars", "png", "image/png");
    activeVideo = await upload("wish-video", "mp4", "video/mp4");
    draftVideo = await upload("wish-video", "mp4", "video/mp4");
    orphanVideo = await upload("wish-video", "mp4", "video/mp4");
    audio = await upload("wish-audio", "webm", "audio/webm");
    await insertWish("active", activeImage, activeVideo);
    await insertWish("draft", draftImage, draftVideo);
    const profile = await request(`/rest/v1/profiles?id=eq.${owner.user_id}`, owner.access_token, "PATCH", {
      avatar_url: currentAvatar, username: `sectest_${crypto.randomUUID().slice(0, 8)}`, username_confirmed: true,
    });
    assert.equal(profile.ok, true);
    giveawayId = crypto.randomUUID();
    const giveaway = await request("/rest/v1/giveaways", owner.access_token, "POST", {
      id: giveawayId, giver_id: owner.user_id, giver_display_name: "Access test",
      title: "Temporary giveaway access fixture", description: "Removed after security verification",
      category: "other", giveaway_type: "item", status: "active", image_url: await imageReference(giveawayImage),
    });
    assert.equal(giveaway.ok, true, `giveaway fixture failed: ${giveaway.status}`);
  });

  after(async () => {
    for (const id of wishes) {
      await request(`/rest/v1/wish_updates?wish_id=eq.${id}`, owner.access_token, "DELETE");
      const result = await request(`/rest/v1/wishes?id=eq.${id}`, owner.access_token, "DELETE");
      assert.equal(result.ok, true, "Could not clean temporary wish");
    }
    if (giveawayId) {
      const result = await request(`/rest/v1/giveaways?id=eq.${giveawayId}`, owner.access_token, "DELETE");
      assert.equal(result.ok, true, "Could not clean temporary giveaway");
    }
    if (owner.user_id) await request(`/rest/v1/profiles?id=eq.${owner.user_id}`, owner.access_token, "PATCH", { avatar_url: null });
    for (const [bucket, prefixes] of files) {
      const result = await request(`/storage/v1/object/${bucket}`, owner.access_token, "DELETE", { prefixes });
      assert.equal(result.ok, true, "Could not clean temporary uploads");
    }
  });

  it("wish updates follow parent visibility and deny guests", async () => {
    const active = wishes[0];
    const draft = wishes[1];
    assert.ok(active && draft);
    const visible = await request(`/rest/v1/wish_updates?wish_id=eq.${active}`, viewer.access_token);
    assert.equal(visible.ok, true);
    assert.equal((await visible.json() as unknown[]).length, 1);
    const hidden = await request(`/rest/v1/wish_updates?wish_id=eq.${draft}`, viewer.access_token);
    assert.equal(hidden.ok, true);
    assert.equal((await hidden.json() as unknown[]).length, 0);
    const own = await request(`/rest/v1/wish_updates?wish_id=eq.${draft}`, owner.access_token);
    assert.equal((await own.json() as unknown[]).length, 1);
    assert.equal((await request(`/rest/v1/wish_updates?wish_id=eq.${active}`, null)).ok, false);
  });

  it("videos allow exact published attachments but deny private and unattached recordings", async () => {
    assert.equal((await sign("wish-video", activeVideo, viewer.access_token)).ok, true);
    assert.equal((await sign("wish-video", draftVideo, viewer.access_token)).ok, false);
    assert.equal((await sign("wish-video", orphanVideo, viewer.access_token)).ok, false);
    assert.equal((await sign("wish-video", draftVideo, owner.access_token)).ok, true);
    assert.equal((await sign("wish-video", activeVideo, null)).ok, false);
    const spoof = await request("/rest/v1/rpc/can_view_attached_wish_video", viewer.access_token, "POST", {
      _viewer: owner.user_id, _path: activeVideo,
    });
    assert.equal(await spoof.json(), false);
  });

  it("retired audio remains owner-only", async () => {
    assert.equal((await sign("wish-audio", audio, owner.access_token)).ok, true);
    assert.equal((await sign("wish-audio", audio, viewer.access_token)).ok, false);
    assert.equal((await sign("wish-audio", audio, null)).ok, false);
  });

  it("members can see only the current attached avatar, not discarded photos", async () => {
    assert.equal((await sign("profile-avatars", currentAvatar, viewer.access_token)).ok, true);
    assert.equal((await sign("profile-avatars", oldAvatar, viewer.access_token)).ok, false);
    assert.equal((await sign("profile-avatars", oldAvatar, owner.access_token)).ok, true);
    assert.equal((await sign("profile-avatars", currentAvatar, null)).ok, false);
  });

  it("wish images deny drafts and orphan files; guests retain published giveaway photos", async () => {
    assert.equal((await sign("wish-images", activeImage, viewer.access_token)).ok, true);
    assert.equal((await sign("wish-images", draftImage, viewer.access_token)).ok, false);
    assert.equal((await sign("wish-images", orphanImage, viewer.access_token)).ok, false);
    assert.equal((await sign("wish-images", draftImage, owner.access_token)).ok, true);
    assert.equal((await sign("wish-images", activeImage, null)).ok, false);
    assert.equal((await sign("wish-images", giveawayImage, null)).ok, true);
  });
});