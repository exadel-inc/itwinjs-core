/*---------------------------------------------------------------------------------------------
* Copyright (c) Bentley Systems, Incorporated. All rights reserved.
* See LICENSE.md in the project root for license terms and full copyright notice.
*--------------------------------------------------------------------------------------------*/
/** @packageDocumentation
 * @module Rendering
 */

import { ColorDef, FeatureIndex, QParams3d } from "@itwin/core-common";

/** @internal */
export interface PointCloudArgs {
  positions: Uint8Array | Uint16Array | Float32Array;
  qparams: QParams3d;
  /** Either one color per point (3 bytes each, ordered per [[colorFormat]]), or a single color applied uniformly to every point.
   * The transparency of a uniform color is ignored.
   */
  colors: Uint8Array | ColorDef;
  features: FeatureIndex;
  voxelSize: number;
  colorFormat: "bgr" | "rgb";
}
