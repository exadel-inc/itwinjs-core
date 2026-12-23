/*---------------------------------------------------------------------------------------------
 * Copyright (c) Bentley Systems, Incorporated. All rights reserved.
 * See LICENSE.md in the project root for license terms and full copyright notice.
 *--------------------------------------------------------------------------------------------*/
/** @packageDocumentation
 * @module Metadata
 */

import { FormatDefinition, FormatProps, UnitSystemKey } from "@itwin/core-quantity";

/**
 * Union of the JSON props of all ECProperty types.
 * @public @preview
 */
export type AnyPropertyProps =
  | PrimitivePropertyProps
  | StructPropertyProps
  | PrimitiveArrayPropertyProps
  | StructArrayPropertyProps
  | NavigationPropertyProps;
/**
 * Union of the JSON props of all ECClass types.
 * @public @preview
 */
export type AnyClassProps =
  | EntityClassProps
  | MixinProps
  | CustomAttributeClassProps
  | RelationshipClassProps;
/**
 * Union of the JSON props of all schema item types.
 * @public @preview
 */
export type AnySchemaItemProps =
  | AnyClassProps
  | EnumerationProps
  | KindOfQuantityProps
  | PropertyCategoryProps
  | SchemaItemUnitProps
  | InvertedUnitProps
  | ConstantProps
  | PhenomenonProps
  | SchemaItemFormatProps
  | SchemaItemOverrideFormatProps;

/**
 * JSON Object interface used to deserialize into a [[Schema]].
 * @public @preview
 */
export interface SchemaProps {
  /** The URL of the JSON schema that this schema's JSON conforms to. */
  readonly $schema: string;
  /** The name of the schema. */
  readonly name: string;
  /** The version of the schema, in the format "RR.WW.mm" (read, write and minor version). */
  readonly version: string;
  /** The short alias of the schema, used to qualify the names of its items. */
  readonly alias: string;
  /** A user-friendly display label for the schema. */
  readonly label?: string;
  /** A description of the schema. */
  readonly description?: string;
  /** The other schemas this schema references. */
  readonly references?: SchemaReferenceProps[];
  /** The items defined in the schema, keyed by item name. */
  readonly items?: { [name: string]: SchemaItemProps };
  /** The custom attributes applied to the schema. Each entry holds the properties of one custom attribute, keyed by property name, along with its "className". */
  readonly customAttributes?: Array<{ [value: string]: any }>;
  /** The major version of the EC specification the schema conforms to. */
  readonly ecSpecMajorVersion?: number;
  /** The minor version of the EC specification the schema conforms to. */
  readonly ecSpecMinorVersion?: number;
}

/**
 * JSON Object interface used to deserialize into a [[SchemaKey]].
 * @public @preview
 */
export interface SchemaKeyProps {
  /** The schema name */
  readonly name: string;
  /** Read version of the schema */
  readonly read: number;
  /** Write version of the schema */
  readonly write: number;
  /** Minor version of the schema */
  readonly minor: number;
}

/**
 * JSON Object interface describing a reference from a schema to another schema.
 * @public @preview
 */
export interface SchemaReferenceProps {
  /** The name of the referenced schema. */
  readonly name: string;
  /** The version of the referenced schema, in the format "RR.WW.mm" (read, write and minor version). */
  readonly version: string;
}

/**
 * JSON Object interface used to deserialize into a [[SchemaItem]]. Base of the props of every schema item type.
 * @public @preview
 */
export interface SchemaItemProps {
  // NEEDSWORK: Still need to clarify how single-item deserialization works...
  /** The URL of the JSON schema that this item's JSON conforms to. Only used when the item is serialized on its own, outside of its schema. */
  readonly $schema?: string;
  /** The name of the schema that contains this item. Required when the item is serialized on its own, outside of its schema. */
  readonly schema?: string; // conditionally required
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
  /** The major version of the EC specification of the schema the item was originally defined in. */
  readonly originalECSpecMajorVersion?: number;
  /** The minor version of the EC specification of the schema the item was originally defined in. */
  readonly originalECSpecMinorVersion?: number;
}

/**
 * JSON Object interface used to deserialize into an [[ECClass]]. Base of the props of every class type.
 * @public @preview
 */
export interface ClassProps extends SchemaItemProps {
  /** The class modifier: "None", "Abstract" or "Sealed". Defaults to "None". */
  readonly modifier?: string;
  /** The full name ("SchemaName.ClassName") of the base class. */
  readonly baseClass?: string;
  /** The properties defined directly on the class. */
  readonly properties?: AnyPropertyProps[];
}

/**
 * JSON Object interface used to deserialize into an [[EntityClass]].
 * @public @preview
 */
export interface EntityClassProps extends ClassProps {
  /** The full names ("SchemaName.MixinName") of the mixins applied to the class. */
  readonly mixins?: string[];
}

/**
 * JSON Object interface used to deserialize into a [[Mixin]].
 * @public @preview
 */
export interface MixinProps extends ClassProps {
  /** The full name ("SchemaName.ClassName") of the entity class the mixin can be applied to. */
  readonly appliesTo: string;
}

/**
 * JSON Object interface used to deserialize into a [[StructClass]].
 * @public @preview
 */
export type StructClassProps = ClassProps;

/**
 * JSON Object interface used to deserialize into a [[CustomAttributeClass]].
 * @public @preview
 */
export interface CustomAttributeClassProps extends ClassProps {
  /**
   * Can be any combination of the [CustomAttributeContainerType]($docs/bis/ec/customattribute-container-types.md) string values
   * separated by commas.
   */
  readonly appliesTo: string;
}

/**
 * JSON Object interface used to deserialize into a [[RelationshipClass]].
 * @public @preview
 */
export interface RelationshipClassProps extends ClassProps {
  /** The strength of the relationship: "Referencing", "Holding" or "Embedding". */
  readonly strength: string;
  /** The direction in which the strength applies: "Forward" or "Backward". */
  readonly strengthDirection: string;
  /** The source constraint of the relationship. */
  readonly source: RelationshipConstraintProps;
  /** The target constraint of the relationship. */
  readonly target: RelationshipConstraintProps;
}

/**
 * JSON Object interface used to deserialize into a [[RelationshipConstraint]].
 * @public @preview
 */
export interface RelationshipConstraintProps {
  /** The multiplicity of the constraint, e.g. "(0..*)" or "(1..1)". */
  readonly multiplicity: string;
  /** A user-friendly label describing the role of this end of the relationship. */
  readonly roleLabel: string;
  /** Whether classes derived from the constraint classes are also allowed. */
  readonly polymorphic: boolean;
  /** The full name of the class that all constraint classes must derive from. Required when there is more than one constraint class. */
  readonly abstractConstraint?: string;
  /** The full names of the classes allowed at this end of the relationship. */
  readonly constraintClasses: string[];
  /** The custom attributes applied to the constraint. Each entry holds the properties of one custom attribute, keyed by property name, along with its "className". */
  readonly customAttributes?: Array<{ [value: string]: any }>;
}

/**
 * JSON Object interface used to deserialize into an [[Enumeration]].
 * @public @preview
 */
export interface EnumerationProps extends SchemaItemProps {
  /** The backing primitive type of the enumeration: "int" or "string". */
  readonly type: string;
  /** Whether values are restricted to the defined enumerators. */
  readonly isStrict: boolean;
  /** The enumerators of the enumeration. */
  readonly enumerators: EnumeratorProps[];
}

/**
 * JSON Object interface describing one enumerator of an [[Enumeration]].
 * @public @preview
 */
export interface EnumeratorProps {
  /** The name of the enumerator, unique within its enumeration. */
  readonly name: string;
  /** The value of the enumerator. Its type matches the enumeration's backing type. */
  readonly value: string | number;
  /** A user-friendly display label for the enumerator. */
  readonly label?: string;
  /** A description of the enumerator. */
  readonly description?: string;
}

/**
 * JSON Object interface used to deserialize into a [[KindOfQuantity]].
 * @public @preview
 */
export interface KindOfQuantityProps extends SchemaItemProps {
  /** The full name of the unit values are persisted in. */
  readonly persistenceUnit: string;
  /** The formats used to present values, either one format string or a list of them, each optionally overridden ("Format[Unit|label]"). */
  readonly presentationUnits?: string | string[];
  /** The relative error allowed when values are converted between units. */
  readonly relativeError: number;
}

/**
 * JSON Object interface used to deserialize into a [[PropertyCategory]].
 * @public @preview
 */
export interface PropertyCategoryProps extends SchemaItemProps {
  /** The priority of the category, used to order categories for display. */
  readonly priority: number;
}

/**
 * JSON Object interface used to deserialize into a [[Property]]. Base of the props of every property type.
 * @public @preview
 */
export interface PropertyProps {
  /** The name of the property, unique within its class. */
  readonly name: string;
  /** The kind of property, e.g. "PrimitiveProperty", "StructProperty" or "NavigationProperty". */
  readonly type: string;
  /** A description of the property. */
  readonly description?: string;
  /** A user-friendly display label for the property. */
  readonly label?: string;
  /** Whether the property is read-only. */
  readonly isReadOnly?: boolean;
  /** The full name of the [[PropertyCategory]] the property belongs to. */
  readonly category?: string;
  /** The priority of the property, used to order properties for display. */
  readonly priority?: number;
  /** Whether the property is inherited from a base class. */
  readonly inherited?: boolean;
  /** The full name of the [[KindOfQuantity]] of the property's values. */
  readonly kindOfQuantity?: string;
  /** The custom attributes applied to the property. Each entry holds the properties of one custom attribute, keyed by property name, along with its "className". */
  readonly customAttributes?: Array<{ [value: string]: any }>;
}

/**
 * JSON Object interface with the props shared by primitive and enumeration properties.
 * @public @preview
 */
export interface PrimitiveOrEnumPropertyBaseProps extends PropertyProps {
  /** The extended type name, which gives applications more detail about how to interpret the value. */
  readonly extendedTypeName?: string;
  /** The minimum length of a string or binary value. */
  readonly minLength?: number;
  /** The maximum length of a string or binary value. */
  readonly maxLength?: number;
  /** The minimum allowed numeric value. */
  readonly minValue?: number;
  /** The maximum allowed numeric value. */
  readonly maxValue?: number;
}

/**
 * JSON Object interface used to deserialize into a [[PrimitiveProperty]].
 * @public @preview
 */
export interface PrimitivePropertyProps
  extends PrimitiveOrEnumPropertyBaseProps {
  /** The primitive type of the property, e.g. "string", "int" or "point3d", or the full name of an enumeration. */
  readonly typeName: string;
}

/**
 * JSON Object interface used to deserialize into a [[StructProperty]].
 * @public @preview
 */
export interface StructPropertyProps extends PropertyProps {
  /** The full name of the struct class of the property. */
  readonly typeName: string;
}

/**
 * JSON Object interface used to deserialize into an [[EnumerationProperty]].
 * @public @preview
 */
export interface EnumerationPropertyProps
  extends PrimitiveOrEnumPropertyBaseProps {
  /** The full name of the enumeration of the property. */
  readonly typeName: string;
}

/**
 * JSON Object interface with the props shared by array properties.
 * @public @preview
 */
export interface ArrayPropertyProps extends PrimitiveOrEnumPropertyBaseProps {
  /** The minimum number of elements in the array. */
  readonly minOccurs?: number;
  /** The maximum number of elements in the array. */
  readonly maxOccurs?: number;
}

/**
 * JSON Object interface used to deserialize into a primitive array property.
 * @public @preview
 */
export interface PrimitiveArrayPropertyProps extends ArrayPropertyProps {
  /** The primitive type of the array elements, or the full name of an enumeration. */
  readonly typeName: string;
}

/**
 * JSON Object interface used to deserialize into a struct array property.
 * @public @preview
 */
export interface StructArrayPropertyProps extends ArrayPropertyProps {
  /** The full name of the struct class of the array elements. */
  readonly typeName: string;
}

/**
 * JSON Object interface used to deserialize into a [[NavigationProperty]].
 * @public @preview
 */
export interface NavigationPropertyProps extends PropertyProps {
  /** The full name of the relationship class the property navigates. */
  readonly relationshipName: string;
  /** The direction in which the relationship is navigated: "Forward" or "Backward". */
  readonly direction: string;
}

/**
 * JSON Object interface used to deserialize into a [[Constant]].
 * @public @preview
 */
export interface ConstantProps extends SchemaItemProps {
  /** The full name of the [[Phenomenon]] the constant measures. */
  readonly phenomenon: string;
  /** The definition of the constant, as an expression of other units or constants. */
  readonly definition: string;
  /** The numerator of the constant's ratio to its definition. Defaults to 1. */
  readonly numerator?: number;
  /** The denominator of the constant's ratio to its definition. Defaults to 1. */
  readonly denominator?: number;
}

/**
 * JSON Object interface used to deserialize into a [[Format]] schema item.
 * @public @preview
 */
export type SchemaItemFormatProps = SchemaItemProps & FormatProps;

/**
 * This interface defines properties necessary to support persistence of a set of formats.
 * @beta
 */
export interface FormatSet {
  /** The unique name identifier for this format set. */
  name: string;
  /** The display label for this format set. */
  label: string;
  /** The description for this format set. */
  description?: string;
  /** A [UnitSystemKey]($quantity) that determines the unit system for this format set. */
  unitSystem: UnitSystemKey;
  /** 
   * A mapping of kind of quantity identifiers to their corresponding format properties.
   * When a format is a [FormatDefinition]($quantity), it defines the complete format specification.
   * When a format is a string, it references another kindOfQuantityId to map one format to another.
   */
  formats: { [kindOfQuantityId: string]: FormatDefinition | string };
}

/**
 * JSON Object interface used to deserialize into an [[OverrideFormat]].
 * @public @preview
 */
export interface SchemaItemOverrideFormatProps extends SchemaItemFormatProps {
  /** The full name of the format being overridden. */
  readonly parent: string;
}

/**
 * JSON Object interface used to deserialize into an [[InvertedUnit]].
 * @public @preview
 */
export interface InvertedUnitProps extends SchemaItemProps {
  /** The full name of the unit this unit is the inverse of. */
  readonly invertsUnit: string;
  /** The full name of the [[UnitSystem]] the unit belongs to. */
  readonly unitSystem: string;
}

/**
 * JSON Object interface used to deserialize into a [[Phenomenon]].
 * @public @preview
 */
export interface PhenomenonProps extends SchemaItemProps {
  /** The definition of the phenomenon, as an expression of other phenomena, e.g. "LENGTH*LENGTH". */
  readonly definition: string;
}

/**
 * JSON Object interface used to deserialize into a [[UnitSystem]].
 * @public @preview
 */
export type UnitSystemProps = SchemaItemProps;

/**
 * JSON Object interface used to deserialize into a [[Unit]].
 * @public @preview
 */
export interface SchemaItemUnitProps extends SchemaItemProps {
  /** The full name of the [[Phenomenon]] the unit measures. */
  readonly phenomenon: string;
  /** The full name of the [[UnitSystem]] the unit belongs to. */
  readonly unitSystem: string;
  /** The definition of the unit, as an expression of other units or constants. */
  readonly definition: string;
  /** The numerator of the unit's ratio to its definition. Defaults to 1. */
  readonly numerator?: number;
  /** The denominator of the unit's ratio to its definition. Defaults to 1. */
  readonly denominator?: number;
  /** The offset added after applying the ratio to convert to the definition, e.g. for temperature units. Defaults to 0. */
  readonly offset?: number;
}
