/*---------------------------------------------------------------------------------------------
* Copyright (c) Bentley Systems, Incorporated. All rights reserved.
* See LICENSE.md in the project root for license terms and full copyright notice.
*--------------------------------------------------------------------------------------------*/
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { Point3d } from "@itwin/core-geometry";
import { EmptyLocalization } from "@itwin/core-common";
import { IModelApp } from "../../IModelApp";
import { ScreenViewport } from "../../Viewport";
import { BeButton, BeButtonEvent, CoordSource } from "../../tools/Tool";
import { PanViewTool } from "../../tools/ViewTool";
import { openBlankViewport } from "../openBlankViewport";

describe("PanViewTool", () => {
  beforeAll(async () => IModelApp.startup({ localization: new EmptyLocalization() }));
  afterAll(async () => IModelApp.shutdown());

  function makeEvent(vp: ScreenViewport, x: number, y: number): BeButtonEvent {
    const viewPoint = new Point3d(x, y, 0);
    const point = vp.viewToWorld(viewPoint);
    return new BeButtonEvent({ point, rawPoint: point.clone(), viewPoint, viewport: vp, coordsFrom: CoordSource.User, button: BeButton.Data });
  }

  it("ignores motion from a viewport other than the one being panned", async () => {
    using vp1 = openBlankViewport();
    using vp2 = openBlankViewport();
    const tool = new PanViewTool(vp1);
    await tool.onDataButtonDown(makeEvent(vp1, 50, 50));

    const origin = vp1.view.getOrigin().clone();
    await tool.onMouseMotion(makeEvent(vp2, 90, 90));
    expect(vp1.view.getOrigin().isAlmostEqual(origin)).toBe(true);

    await tool.onMouseMotion(makeEvent(vp1, 90, 90));
    expect(vp1.view.getOrigin().isAlmostEqual(origin)).toBe(false);
  });
});
