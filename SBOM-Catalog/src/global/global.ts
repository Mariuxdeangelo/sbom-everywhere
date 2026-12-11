/*
Mapping algorithm to get the raw data into the different Plots.
 */

import type { Filter } from "../types/filter";
import type { Tool } from "../types/tool";
import type { Tree } from "../types/tree";
import { AggregationModes } from "../types/view";

/** Label used for tools that have no value for a list attribute (e.g. no Languages). */
export const UNSPECIFIED = "Unspecified";

/*
Builds the plot tree: one level per enabled filter, in the order of the filters.

At every level the tools are put into buckets in a single pass, one bucket per value of that
level's attribute, and each bucket becomes a child node. How list attributes are bucketed
depends on the aggregation mode:
- Normalize: a tool goes into one bucket per value, so a tool with Abilities [Generate, Convert]
  appears under both "Generate" and "Convert".
- Aggregate: the values are combined into a single bucket (e.g. "Generate-Convert"), so each
  tool appears exactly once per level.
An empty list goes into the "Unspecified" bucket; tools without the attribute at all are left out.
Children keep the order in which their value first occurs in the data.
 */
export function generateTreeObject(filters: Filter[], tools: Tool[], mode: AggregationModes): Tree {
    const attributes = filters.filter(filter => filter.enabled).map(filter => filter.name)
    return {
        name: 'Landscape',
        value: 0,
        children: buildLevel(attributes, 0, tools, mode === AggregationModes.Aggregate)
    }
}

function buildLevel(attributes: Array<keyof Tool>, level: number, tools: Tool[], aggregate: boolean): Tree[] {
    if (level === attributes.length) {
        return []
    }

    const buckets = new Map<string, Tool[]>()
    for (const tool of tools) {
        for (const key of bucketKeys(tool, attributes[level], aggregate)) {
            let bucket = buckets.get(key)
            if (!bucket) {
                bucket = []
                buckets.set(key, bucket)
            }
            bucket.push(tool)
        }
    }

    const result: Tree[] = []
    for (const [name, bucket] of buckets) {
        result.push({ name, value: 1, children: buildLevel(attributes, level + 1, bucket, aggregate) })
    }
    return result
}

function bucketKeys(tool: Tool, attribute: keyof Tool, aggregate: boolean): Iterable<string> {
    const value: string | string[] | undefined = tool[attribute]
    if (value == null) return []
    if (!Array.isArray(value)) return [value]
    if (value.length === 0) return [UNSPECIFIED]
    // A value listed twice in the data would otherwise put the tool into its bucket twice.
    return aggregate ? [value.join('-')] : new Set(value)
}
