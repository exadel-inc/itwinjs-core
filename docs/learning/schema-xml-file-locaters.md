# Loading ECSchemas with Schema Locaters

An [EC Schema](https://www.itwinjs.org/reference/ecschema-metadata/metadata/schema) is always loaded into a [SchemaContext](https://www.itwinjs.org/reference/ecschema-metadata/context/schemacontext). The context caches loaded schemas and asks its registered locaters — implementations of [ISchemaLocater](https://www.itwinjs.org/reference/ecschema-metadata/context/ischemalocater) — for any schema it does not have yet. The Bentley package [@itwin/ecschema-locaters](https://www.itwinjs.org/reference/ecschema-locaters) provides locaters for XML and JSON files and for XML strings; [@itwin/ecschema-metadata](https://www.itwinjs.org/reference/ecschema-metadata) provides a JSON locater; and iModels expose a context whose locaters read the schemas stored in the iModel.

## Why use a locater instead of Schema.fromJson

`Schema.fromJson` deserializes exactly one schema. Almost every schema references other schemas (`BisCore`, `CoreCustomAttributes`, `Units`, ...), and while reading it the referenced schemas are requested from the `SchemaContext`. If the context cannot supply them, loading fails:

```ts
[[include:SchemaLocaters.fromJsonWithoutLocater]]
```

Without a locater you would have to find every referenced schema yourself, and every schema *they* reference, and load them all into the context in dependency order before loading your own schema. A locater does this for you: the context asks its locaters for each reference by name and version, and loads the references of those references in the same way. Adding a locater to the same example is enough to make it work:

```ts
[[include:SchemaLocaters.fromJsonWithLocater]]
```

Locaters also give you:

- **Loading by name.** `context.getSchema(new SchemaKey("MySchema"))` finds the schema; you do not need to know which file or string it is in.
- **Version matching.** A [SchemaMatchType](https://www.itwinjs.org/reference/ecschema-metadata/context/schemamatchtype) such as `Latest` or `LatestWriteCompatible` picks the right version when several are available.
- **Precedence.** Locaters are searched in the order they were added (after the context's own cache), and a locater added with `addFallbackLocater` is always searched last. This lets your own schemas override standard ones.
- **Loading on demand.** A schema is only read when it, or a schema that references it, is requested.

## Choosing a locater

| Locater | Package | Loads schemas from |
|---------|---------|--------------------|
| [SchemaXmlFileLocater](https://www.itwinjs.org/reference/ecschema-locaters/locaters/schemaxmlfilelocater) | `@itwin/ecschema-locaters` | `*.ecschema.xml` files on search paths |
| [PublishedSchemaXmlFileLocater](https://www.itwinjs.org/reference/ecschema-locaters/locaters/publishedschemaxmlfilelocater) | `@itwin/ecschema-locaters` | The standard schemas shipped with `@itwin/core-backend` |
| [SchemaJsonFileLocater](https://www.itwinjs.org/reference/ecschema-locaters/locaters/schemajsonfilelocater) | `@itwin/ecschema-locaters` | `*.ecschema.json` files on search paths |
| [SchemaXmlStringLocater](https://www.itwinjs.org/reference/ecschema-locaters/locaters/schemaxmlstringlocater) | `@itwin/ecschema-locaters` | ECSchema XML held in strings |
| [SchemaJsonLocater](https://www.itwinjs.org/reference/ecschema-metadata/context/schemajsonlocater) | `@itwin/ecschema-metadata` | A callback that returns the JSON props of a schema by name |
| `IModelDb.schemaContext` | `@itwin/core-backend` | The schemas stored in an iModel, on the backend |
| `IModelConnection.schemaContext` | `@itwin/core-frontend` | The schemas stored in an iModel, on the frontend over RPC |

The file locaters read from the file system and are therefore only available in Node.js (backend) code. All examples below use a schema `SampleDomain` that references `BisCore`, and add a `PublishedSchemaXmlFileLocater` as a fallback so that `BisCore` and its own references can be found.

## XML files: SchemaXmlFileLocater

`SchemaXmlFileLocater` searches the directories added with `addSchemaSearchPath` or `addSchemaSearchPaths` for files named `<SchemaName>.ecschema.xml` or `<SchemaName>.<version>.ecschema.xml`. When several versions of a schema are found, the highest one that satisfies the `SchemaMatchType` is loaded.

```ts
[[include:SchemaLocaters.xmlFile]]
```

## JSON files: SchemaJsonFileLocater

`SchemaJsonFileLocater` works like `SchemaXmlFileLocater` but reads `<SchemaName>.ecschema.json` files. The `name` and `version` properties of the JSON identify the schema.

```ts
[[include:SchemaLocaters.jsonFile]]
```

## XML strings: SchemaXmlStringLocater

When schema XML is not stored in files, for example because it was downloaded or generated, add the strings to a `SchemaXmlStringLocater`. The schema name and version are read from the `<ECSchema>` tag of each string, so several schemas that reference each other can be added to one locater.

```ts
[[include:SchemaLocaters.xmlString]]
```

## JSON objects: SchemaJsonLocater

`SchemaJsonLocater` takes a callback that receives a schema name and returns the schema's JSON props, or `undefined` when it does not know the schema. Use it for schemas held in memory or fetched from a service. If the callback throws, the locater treats the schema as not found.

```ts
[[include:SchemaLocaters.jsonProps]]
```

## Schemas in an iModel on the backend: IModelDb

Each [IModelDb](https://www.itwinjs.org/reference/core-backend/imodels/imodeldb) has a `schemaContext` that is created on first use and already has locaters that read the schemas stored in that iModel. Use it to read the iModel's schemas. To load a schema that is not in the iModel but references schemas that are, create your own context and combine a locater for your schema with a `SchemaJsonLocater` that calls `IModelDb.getSchemaProps`:

```ts
[[include:SchemaLocaters.iModelDb]]
```

Resolving references from the iModel rather than from the standard schemas makes sure your schema is loaded against the versions the iModel actually contains.

## Schemas in an iModel on the frontend: IModelConnection

Each [IModelConnection](https://www.itwinjs.org/reference/core-frontend/imodelconnection/imodelconnection) also has a `schemaContext`, created on first use. It reads schemas from the backend over RPC with an [ECSchemaRpcLocater](https://www.itwinjs.org/reference/ecschema-rpcinterface-common/ecschemarpcinterface/ecschemarpclocater), so the application must register `ECSchemaRpcInterface` on both the frontend and the backend. That locater is added as a fallback, so any locater you add to the context is searched before it:

```ts
import { IModelConnection } from "@itwin/core-frontend";
import { SchemaJsonLocater, SchemaKey, SchemaProps } from "@itwin/ecschema-metadata";

async function loadSchemas(iModel: IModelConnection, localSchemas: Map<string, SchemaProps>) {
  const context = iModel.schemaContext;

  // Read a schema stored in the iModel. Its references are loaded from the iModel as well.
  const bisCore = await context.getSchema(new SchemaKey("BisCore"));

  // Schemas known to the frontend are found first; anything else is requested from the backend.
  context.addLocater(new SchemaJsonLocater((name) => localSchemas.get(name)));
  const mySchema = await context.getSchema(new SchemaKey("MySchema"));

  return { bisCore, mySchema };
}
```

Locaters on the frontend only support the asynchronous methods; `getSchemaSync` on the RPC locater throws. A `BlankConnection` has a `schemaContext`, but its RPC locater cannot reach an iModel and fails when called.

## Schemas included with core-backend

The [@itwin/core-backend](https://www.itwinjs.org/reference/core-backend) package ships a set of standard EC schemas as part of its native assets, accessible via [KnownLocations.nativeAssetsDir](https://www.itwinjs.org/reference/core-backend/imodelhost/knownlocations). These schemas are organized into subdirectories under `ECSchemas/` (currently: `Standard`, `Dgn`, `Domain`, and `ECDb`):

### Standard schemas (`ECSchemas/Standard`)

These are foundational EC schemas used across many iModel domains:

| Schema | Description |
|--------|-------------|
| `Units` | EC unit definitions |
| `Formats` | EC format definitions |
| `CoreCustomAttributes` | Core EC custom attribute definitions |
| `BisCustomAttributes` | BIS-specific custom attribute definitions |
| `EditorCustomAttributes` | Custom attributes used by editors |
| `SchemaLocalizationCustomAttributes` | Custom attributes for schema localization |
| `SchemaUpgradeCustomAttributes` | Custom attributes for schema upgrades |
| `SIUnitSystemDefaults` | SI unit system default definitions |
| `USCustomaryUnitSystemDefaults` | US customary unit system default definitions |

### BIS core schemas (`ECSchemas/Dgn`)

These schemas form the base of the BIS (Base Infrastructure Schema) hierarchy:

| Schema | Description |
|--------|-------------|
| `BisCore` | Base Infrastructure Schema — the root schema for all iModel data |
| `Generic` | Generic domain schema for common geometric elements |
| `ChangedElements` | Schema for tracking changed elements in iModels |

### Domain schemas (`ECSchemas/Domain`)

These schemas represent standardized EC domains included with core-backend:

| Schema | Description |
|--------|-------------|
| `Analytical` | Analytical domain schema |
| `Functional` | Functional domain schema |
| `LinearReferencing` | Linear Referencing domain schema |
| `PhysicalMaterial` | Physical Material domain schema |
| `PresentationRules` | Presentation Rules schema |

### ECDb schemas (`ECSchemas/ECDb`)

These schemas are used internally by ECDb:

| Schema | Description |
|--------|-------------|
| `ECDbChange` | Schema for ECDb change tracking |
| `ECDbFileInfo` | Schema for ECDb file information |
| `ECDbMap` | Schema for ECDb mapping |
| `ECDbMeta` | Schema for ECDb metadata |
| `ECDbSchemaPolicies` | Schema for ECDb schema policies |

## PublishedSchemaXmlFileLocater

The Bentley provided [@itwin/core-backend](https://www.itwinjs.org/reference/core-backend) package includes a set of standard schema assets accessible at [KnownLocations.nativeAssetsDir](https://www.itwinjs.org/reference/core-backend/imodelhost/knownlocations).

While the [SchemaXmlFileLocater](https://www.itwinjs.org/reference/ecschema-locaters/locaters/schemaxmlfilelocater) can locate schemas along user-defined search paths, it cannot access these standard schemas from the backend package assets. These standard schemas can be loaded using the [PublishedSchemaXmlFileLocater](https://www.itwinjs.org/reference/ecschema-locaters/locaters/publishedschemaxmlfilelocater).

### Constructor

The `PublishedSchemaXmlFileLocater` class takes a single argument: the native assets directory path of the backend package. This directory path can be accessed using the [KnownLocations.nativeAssetsDir](https://www.itwinjs.org/reference/core-backend/imodelhost/knownlocations) getter provided by the core-backend package.

The constructor automatically registers search paths for all schema subdirectories found under `ECSchemas/` in that native assets directory. In current core-backend assets, this includes folders such as `Standard`, `Dgn`, `Domain`, and `ECDb`, making the schemas listed above available without any additional configuration.

### Usage

The primary purpose of `PublishedSchemaXmlFileLocater` is to locate the standard schemas released by the core-backend package, making it a read-only locater. User-defined schemas should always take precedence over standard schemas. Therefore, when a schema context has multiple locaters, the `PublishedSchemaXmlFileLocater` should be added last to the locater list. This ensures that standard schemas are loaded only as a fallback when no user-defined version of the schema can be found.

The [SchemaContext](https://www.itwinjs.org/reference/ecschema-metadata/context/schemacontext) provides a method to achieve this: [addFallbackLocater(locater: ISchemaLocater)](https://www.itwinjs.org/reference/ecschema-metadata/context/schemacontext/addFallbackLocater). This method ensures that the locater remains at the end of the list, regardless of any existing locaters in the context or any new locaters added subsequently. Calling `addFallbackLocater` with the `PublishedSchemaXmlFileLocater` ensures that standard schemas are considered as fallbacks.

> `PublishedSchemaXmlFileLocater` is read-only. Calls to `addSchemaSearchPath` or `addSchemaSearchPaths` are silently ignored. To load schemas from additional directories alongside the standard ones, use a separate `SchemaXmlFileLocater` instance.

### Example

```typescript
import { SchemaContext } from "@itwin/ecschema-metadata";
import { PublishedSchemaXmlFileLocater } from "@itwin/ecschema-locaters";
import { KnownLocations } from "@itwin/core-backend";

const schemaContext = new SchemaContext();
const publishedSchemaLocater = new PublishedSchemaXmlFileLocater(KnownLocations.nativeAssetsDir);
schemaContext.addFallbackLocater(publishedSchemaLocater);
```

## Handling schemas delivered with core-backend

This section describes the recommended patterns for working with the standard schemas shipped with `@itwin/core-backend`.

### Loading only standard schemas

If you only need to read standard schemas — for example to inspect `BisCore` or resolve `Units` for unit conversion — add `PublishedSchemaXmlFileLocater` as the sole locater:

```typescript
import { SchemaContext, SchemaKey, SchemaMatchType } from "@itwin/ecschema-metadata";
import { PublishedSchemaXmlFileLocater } from "@itwin/ecschema-locaters";
import { KnownLocations } from "@itwin/core-backend";

const context = new SchemaContext();
context.addLocater(new PublishedSchemaXmlFileLocater(KnownLocations.nativeAssetsDir));

const bisCore = await context.getSchema(new SchemaKey("BisCore"), SchemaMatchType.Latest);
```

### Loading custom schemas that reference standard schemas

The most common pattern is loading your own domain schemas that extend or reference standard BIS schemas. Use a `SchemaXmlFileLocater` for your schemas and add `PublishedSchemaXmlFileLocater` as the fallback so that standard schema references are resolved automatically:

```typescript
import { SchemaContext, SchemaKey, SchemaMatchType } from "@itwin/ecschema-metadata";
import { PublishedSchemaXmlFileLocater, SchemaXmlFileLocater } from "@itwin/ecschema-locaters";
import { KnownLocations } from "@itwin/core-backend";

const context = new SchemaContext();

// Register your own schema search paths first so they take precedence.
const customLocater = new SchemaXmlFileLocater();
customLocater.addSchemaSearchPath("/path/to/my/schemas");
context.addLocater(customLocater);

// Register standard schemas as a fallback so that BisCore, Units, etc.
// are resolved automatically when your schemas reference them.
context.addFallbackLocater(new PublishedSchemaXmlFileLocater(KnownLocations.nativeAssetsDir));

const mySchema = await context.getSchema(new SchemaKey("MyDomainSchema"), SchemaMatchType.Latest);
```

The key points are:
- Add your own locater(s) **before** or via `addLocater` so they are searched first.
- Add `PublishedSchemaXmlFileLocater` via `addFallbackLocater` so it is always searched last. This guarantees your custom schemas override any standard schema of the same name.

### Overriding a standard schema with a custom version

If you need to supply a modified version of a standard schema (for testing or prototyping purposes), place that schema file on a custom search path and register its locater **before** the `PublishedSchemaXmlFileLocater`. Because locaters are searched in registration order, your version will be found first:

```typescript
import { SchemaContext } from "@itwin/ecschema-metadata";
import { PublishedSchemaXmlFileLocater, SchemaXmlFileLocater } from "@itwin/ecschema-locaters";
import { KnownLocations } from "@itwin/core-backend";

const context = new SchemaContext();

// Custom BisCore override lives in this directory.
const overrideLocater = new SchemaXmlFileLocater();
overrideLocater.addSchemaSearchPath("/CustomSchemas/BisCoreOverride");
context.addLocater(overrideLocater);

// All other standard schemas are still resolved from the published set.
context.addFallbackLocater(new PublishedSchemaXmlFileLocater(KnownLocations.nativeAssetsDir));
```
