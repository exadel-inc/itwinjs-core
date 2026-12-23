/*---------------------------------------------------------------------------------------------
* Copyright (c) Bentley Systems, Incorporated. All rights reserved.
* See LICENSE.md in the project root for license terms and full copyright notice.
*--------------------------------------------------------------------------------------------*/
/** @packageDocumentation
 * @module ECSQL
 */

/** Properties of a reference from an ECSchema to another ECSchema.
 * @public
 */
export interface ECSchemaReferenceProps {
  /** The name of the referenced schema. */
  readonly name: string;
  /** The version of the referenced schema, in the format "RR.WW.mm" (read, write and minor version). */
  readonly version: string;
}

/** Properties of an item (class, enumeration, kind of quantity, unit, etc.) defined in an ECSchema.
 * @public
 */
export interface ECSchemaItemProps {
  /** The URL of the JSON schema that this item's JSON conforms to. Only used when the item is serialized on its own, outside of its schema. */
  readonly $schema?: string;
  /** The name of the schema that contains this item. Only used when the item is serialized on its own, outside of its schema. */
  readonly schema?: string;
  /** The version of the schema that contains this item. Only used when the item is serialized on its own, outside of its schema. */
  readonly schemaVersion?: string;
  /** The name of the item, unique within its schema. */
  readonly name?: string;
  /** The type of the item, e.g. "EntityClass", "Enumeration" or "KindOfQuantity". */
  readonly schemaItemType?: string;
  /** A user-friendly display label for the item. */
  readonly label?: string;
  /** A description of the item. */
  readonly description?: string;
  /** The custom attributes applied to the item. Each entry holds the properties of one custom attribute, keyed by property name, along with its "className". */
  readonly customAttributes?: Array<{ [value: string]: any }>;
}

/** Properties of an ECSchema
 *  @public
 */
export interface ECSchemaProps {
  /** The URL of the JSON schema that this schema's JSON conforms to. */
  readonly $schema: string;
  /** The name of the schema. */
  readonly name: string;
  /** The version of the schema, in the format "RR.WW.mm" (read, write and minor version). */
  readonly version: string;
  /** The short alias of the schema, used to qualify the names of its items in ECSQL and EC expressions. */
  readonly alias: string;
  /** A user-friendly display label for the schema. */
  readonly label?: string;
  /** A description of the schema. */
  readonly description?: string;
  /** The other schemas this schema references. */
  readonly references?: ECSchemaReferenceProps[];
  /** The items defined in the schema, keyed by item name. */
  readonly items?: { [name: string]: ECSchemaItemProps };
  /** The custom attributes applied to the schema. Each entry holds the properties of one custom attribute, keyed by property name, along with its "className". */
  readonly customAttributes?: Array<{ [value: string]: any }>;
}
