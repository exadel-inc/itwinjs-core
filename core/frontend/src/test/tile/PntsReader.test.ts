/*---------------------------------------------------------------------------------------------
* Copyright (c) Bentley Systems, Incorporated. All rights reserved.
* See LICENSE.md in the project root for license terms and full copyright notice.
*--------------------------------------------------------------------------------------------*/

import { describe, expect, it } from "vitest";
import { ByteStream } from "@itwin/core-bentley";
import { Range3d } from "@itwin/core-geometry";
import { ColorDef, TileFormat } from "@itwin/core-common";
import { IModelConnection } from "../../IModelConnection";
import { PointCloudArgs } from "../../common/internal/render/PointCloudPrimitive";
import { RenderSystem } from "../../render/RenderSystem";
import { readPntsColors, readPointCloudTileContent, RealityTile } from "../../tile/internal";

/* eslint-disable @typescript-eslint/naming-convention */

describe("readPntsColors", () => {
  it("reads RGB", () => {
    const pntsProps = {
      POINTS_LENGTH: 3,
      POSITION: { byteOffset: -999 },
      RGB: { byteOffset: 0 },
    };

    const rgb = [0, 1, 2, 3, 4, 5, 6, 7, 8];
    const stream = ByteStream.fromUint8Array(new Uint8Array(rgb));
    const result = readPntsColors(stream, 0, pntsProps)!;
    expect(Array.from(result)).to.deep.equal(rgb);
  });

  it("converts RGBA to RGB", () => {
    const pntsProps = {
      POINTS_LENGTH: 3,
      POSITION: { byteOffset: -999 },
      RGBA: { byteOffset: 0 },
    };

    const stream = ByteStream.fromUint8Array(new Uint8Array([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]));
    const result = readPntsColors(stream, 0, pntsProps)!;
    expect(Array.from(result)).to.deep.equal([0, 1, 2, 4, 5, 6, 8, 9, 10]);
  });
});

describe("readPointCloudTileContent", () => {
  async function readColors(featureTable: object, binary: number[]): Promise<PointCloudArgs["colors"]> {
    const json = new TextEncoder().encode(JSON.stringify(featureTable));
    const headerLength = 28;
    const bytes = new Uint8Array(headerLength + json.length + binary.length);
    const header = new DataView(bytes.buffer);
    header.setUint32(0, TileFormat.Pnts, true);
    header.setUint32(4, 1, true);
    header.setUint32(8, bytes.length, true);
    header.setUint32(12, json.length, true);
    header.setUint32(16, binary.length, true);
    bytes.set(json, headerLength);
    bytes.set(binary, headerLength + json.length);

    let args: PointCloudArgs | undefined;
    const system = {
      createPointCloud: (pointCloudArgs: PointCloudArgs) => { args = pointCloudArgs; return {}; },
      createBatch: (graphic: unknown) => graphic,
    } as unknown as RenderSystem;
    const tile = { contentRange: Range3d.createXYZXYZ(0, 0, 0, 1, 1, 1), additiveRefinement: false } as unknown as RealityTile;

    await readPointCloudTileContent(ByteStream.fromUint8Array(bytes), {} as IModelConnection, "0x1", true, tile, system);
    expect(args).toBeDefined();
    return args!.colors;
  }

  // Two quantized points.
  const positions = [0, 0, 0, 0, 0, 0, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff];
  const quantized = {
    POINTS_LENGTH: 2,
    POSITION_QUANTIZED: { byteOffset: 0 },
    QUANTIZED_VOLUME_OFFSET: [0, 0, 0],
    QUANTIZED_VOLUME_SCALE: [1, 1, 1],
  };

  it("uses per-point colors if present", async () => {
    const colors = await readColors({ ...quantized, RGB: { byteOffset: positions.length } }, [...positions, 1, 2, 3, 4, 5, 6]);
    expect(colors).instanceOf(Uint8Array);
    expect(Array.from(colors as Uint8Array)).to.deep.equal([1, 2, 3, 4, 5, 6]);
  });

  it("uses uniform CONSTANT_RGBA color instead of allocating per-point colors", async () => {
    const colors = await readColors({ ...quantized, CONSTANT_RGBA: [10, 20, 30, 40] }, positions);
    expect(colors).instanceOf(ColorDef);
    expect((colors as ColorDef).equals(ColorDef.from(10, 20, 30))).toBe(true);
  });

  it("uses uniform white if no color is specified", async () => {
    const colors = await readColors(quantized, positions);
    expect(colors).instanceOf(ColorDef);
    expect((colors as ColorDef).equals(ColorDef.white)).toBe(true);
  });
});
