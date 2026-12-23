# Accessing Elements in an IModelDb

An iTwin.js [Element]($backend) is an in-memory representation of a [BIS Element](../../bis/guide/fundamentals/element-fundamentals.md). An Element object provides easy access to a set of properties and [Aspects](../Glossary.md#elementaspect).

[IModelDb.elements]($backend) represents the collection of Elements in an iModel.

Every iModel contains a single "root" [Subject]($backend) element that is the parent of all partitions. It is accessed by a special function called [IModelDb.Elements.getRootSubject]($backend).

You can look up all other elements in various ways. As described in BIS Element Fundamentals, an element is identified by a unique Id and may also have a Code and/or a FederationGuid. If you know one of these identifiers, you can look up an element very efficiently. The [IModelDb.Elements.getElement]($backend) method makes that easy.

## Element Id, Code, and FederationGuid

As described in [BIS Element Fundamentals](../../bis/guide/fundamentals/element-fundamentals.md), an element can be identified in three ways:

| Identifier | Type | Uniqueness | Notes |
| --- | --- | --- | --- |
| [Element.id]($backend) | [Id64String]($bentley) | Unique within one iModel | Always present. Assigned by the iModel when the element is inserted, so the same real-world object generally has different Ids in different iModels. |
| [Element.code]($backend) | [Code]($common) | Unique within one iModel for a given [CodeSpec]($common), scope element, and value | Optional ("null" codes have an empty value and are not unique). A human-readable name; see [Codes](../../bis/guide/fundamentals/codes.md). |
| [Element.federationGuid]($backend) | [GuidString]($bentley) | Globally unique | Optional. Stays the same when the element is copied or synchronized to other iModels, so it is the identifier to use to correlate elements across iModels and external systems. |

Each element row stores all three, so given any one of them you can find the other two:

| You have | To get the Id | To get the Code | To get the FederationGuid |
| --- | --- | --- | --- |
| Id | - | `getElement(id).code` | [IModelDb.Elements.getFederationGuidFromId]($backend) |
| Code | [IModelDb.Elements.queryElementIdByCode]($backend) | - | `getElement(code).federationGuid` |
| FederationGuid | [IModelDb.Elements.getIdFromFederationGuid]($backend) | `getElement(federationGuid).code` | - |

To load the element itself, pass any of the three identifiers (or an [ElementLoadProps]($common) with `id`, `code`, or `federationGuid` set) to:

- [IModelDb.Elements.getElement]($backend) or [IModelDb.Elements.tryGetElement]($backend) to get an [Element]($backend) object.
- [IModelDb.Elements.getElementProps]($backend) or [IModelDb.Elements.tryGetElementProps]($backend) to get just its [ElementProps]($common), which is cheaper when you do not need an `Element` instance.

The `get` methods throw if no element matches; the `tryGet` methods return `undefined` instead. To build a `Code` to look up, use the `createCode` method of the element's class (for example [Subject.createCode]($backend)) or construct a [Code]($common) from the id of its [CodeSpec]($common) (see [IModelDb.codeSpecs]($backend)), the Id of its scope element, and its value.

[[include:Elements.identifiers]]


You can discover an element's Id by [using ECSQL](./ExecutingECSQL.md) to query other properties or [spatial queries](../SpatialQueries.md).
