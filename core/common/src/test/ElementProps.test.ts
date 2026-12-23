/*---------------------------------------------------------------------------------------------
* Copyright (c) Bentley Systems, Incorporated. All rights reserved.
* See LICENSE.md in the project root for license terms and full copyright notice.
*--------------------------------------------------------------------------------------------*/
import { describe, expect, expectTypeOf, it } from "vitest";
import { ClassificationSystemProps, DefinitionElementProps } from "../core-common";

describe("ClassificationSystemProps", () => {
  it("describes a ClassificationSystems:ClassificationSystem definition element", () => {
    expectTypeOf<ClassificationSystemProps>().toExtend<DefinitionElementProps>();
    expectTypeOf<ClassificationSystemProps["source"]>().toEqualTypeOf<string | undefined>();
    expectTypeOf<ClassificationSystemProps["edition"]>().toEqualTypeOf<string | undefined>();
    expectTypeOf<ClassificationSystemProps["location"]>().toEqualTypeOf<string | undefined>();

    const props: ClassificationSystemProps = {
      classFullName: "ClassificationSystems:ClassificationSystem",
      model: "0x10",
      code: { spec: "0x1", scope: "0x10", value: "Uniclass" },
      source: "NBS",
      edition: "2015",
      location: "https://www.thenbs.com/our-tools/uniclass",
    };
    expect(JSON.parse(JSON.stringify(props))).toEqual(props);
  });
});
