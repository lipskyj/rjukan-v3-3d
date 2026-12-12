// CC0 models from Poly Haven for the Polaris 3D games: node games/models/fetch.mjs [id ...]
// Downloads the 1k glTF of each model into raw/<id>/, then packs it to <id>.glb (meshopt geometry, WebP textures at the size in LIST).
// Licence: every Poly Haven asset is CC0 (https://polyhaven.com/license). The list of what we use is LICENCES.md.
import fs from "node:fs"; import path from "node:path"; import { execFileSync } from "node:child_process";
const D = "C:/Dev/rjukan-v3-3d/public/models", CLI = "C:/Dev/polaris-jungle-l05/node_modules/@gltf-transform/cli/bin/cli.js";
/* id: [texture size, simplify error (fraction of the model's size; 0.0001 keeps everything)] */
export const LIST = {
  modern_arm_chair_01: [512, 0.0005], mid_century_lounge_chair: [512, 0.0005], sofa_03: [512, 0.0005], round_wooden_table_01: [512, 0.0005],
  modern_coffee_table_01: [256, 0.0005], metal_office_desk: [512, 0.0005], modern_wooden_cabinet: [512, 0.001], steel_frame_shelves_03: [512, 0.0005],
  potted_plant_04: [512, 0.0005], potted_plant_02: [512, 0.004], modern_ceiling_lamp_01: [256, 0.0005], desk_lamp_arm_01: [256, 0.002],
  wall_clock: [256, 0.0005], hanging_picture_frame_01: [256, 0.0005], cardboard_box_01: [256, 0.002], metal_trash_can: [256, 0.002],
  office_notepads: [256, 0.0001], stationery_supplies: [256, 0.0005], throw_pillows_01: [256, 0.0005], CoffeeCart_01: [512, 0.002],
  korean_fire_extinguisher_01: [256, 0.002], side_table_01: [256, 0.0005], steel_frame_shelves_01: [512, 0.0005], sofa_02: [512, 0.0005],
  hanging_industrial_lamp: [256, 0.001], rubber_duck_toy: [256, 0.001], book_encyclopedia_set_01: [512, 0.006], bar_chair_round_01: [256, 0.001],
  security_camera_01: [256, 0.002], pachira_aquatica_01: [512, 0.01], round_wooden_table_02: [512, 0.0005], coffee_table_round_01: [512, 0.0005], gallinera_table: [512, 0.0005], dining_table: [512, 0.0005],
  WoodenTable_02: [512, 0.0005], industrial_coffee_table: [512, 0.003], wooden_display_shelves_01: [512, 0.0005], ceramic_vase_03: [256, 0.001], calathea_orbifolia_01: [512, 0.003], Ottoman_01: [256, 0.0005],
  dining_chair_02: [512, 0.003], side_table_tall_01: [256, 0.0005], decorative_book_set_01: [512, 0.01], standing_picture_frame_01: [256, 0.0005], anthurium_botany_01: [512, 0.002], planter_box_01: [256, 0.002], television_02: [256, 0.0005], wicker_basket_01: [256, 0.004], plastic_crate_02: [256, 0.001], binder_notebook: [256, 0.003], classic_laptop: [512, 0.001],
};
const get = async (url, file) => { if (fs.existsSync(file) && fs.statSync(file).size > 0) return; const r = await fetch(url); if (!r.ok) throw Error(r.status + " " + url);
  fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, Buffer.from(await r.arrayBuffer())); };
const ids = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(LIST);
for (const id of ids) {
  const [size, err] = LIST[id] || [512, 0.0005], out = path.join(D, id + ".glb");
  try {
    const files = await (await fetch("https://api.polyhaven.com/files/" + id)).json(), g = files.gltf["1k"].gltf, dir = path.join("C:/Dev/rjukan-v3-3d/raw/ph", id);
    await get(g.url, path.join(dir, id + ".gltf"));
    for (const [rel, f] of Object.entries(g.include || {})) await get(f.url, path.join(dir, rel));
    execFileSync("node", [CLI, "optimize", path.join(dir, id + ".gltf"), out, "--compress", "meshopt", "--texture-compress", "webp", "--texture-size", String(size), "--simplify-error", String(err), "--palette", "false"], { stdio: "pipe" });
    console.log(id.padEnd(30), Math.round(fs.statSync(out).size / 1024) + " KB");
  } catch (e) { console.log(id.padEnd(30), "FAILED", String(e.message || e).slice(0, 200)); }
}
