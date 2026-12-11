import { describe, expect, it } from 'vitest';
import { generateTreeObject, UNSPECIFIED } from '../src/global/global';
import type { Filter } from '../src/types/filter';
import type { Tool } from '../src/types/tool';
import type { Tree } from '../src/types/tree';
import { AggregationModes } from '../src/types/view';

const { Normalize, Aggregate } = AggregationModes;

function tool(overrides: Partial<Tool>): Tool {
    return {
        Name: 'tool', Link: 'https://example.org', Publisher: 'pub', Summary: '', License: 'MIT',
        Source: 'Human written', Standards: [], Abilities: [], Types: [], Languages: [],
        ...overrides,
    };
}

const filter = (name: Filter['name'], enabled = true): Filter => ({ name, enabled, description: '' });
const names = (nodes: Tree[] | undefined) => nodes?.map(node => node.name);
const child = (node: Tree | undefined, name: string) => node?.children.find(c => c.name === name);

const tools: Tool[] = [
    tool({ Name: 'A', Abilities: ['Generate', 'Convert'], Languages: ['Go', 'Java', 'Npm'] }),
    tool({ Name: 'B', Abilities: ['Generate'], Languages: [] }),
];

describe('generateTreeObject in Normalize mode', () => {
    it('nests enabled filters in order and ignores disabled ones', () => {
        const filters = [filter('Abilities'), filter('Publisher', false), filter('Name')];
        const tree = generateTreeObject(filters, tools, Normalize);

        expect(tree.name).toBe('Landscape');
        expect(names(tree.children)).toEqual(['Generate', 'Convert']);
        expect(names(child(tree, 'Generate')?.children)).toEqual(['A', 'B']);
        expect(child(child(tree, 'Generate'), 'A')?.children).toEqual([]);
    });

    it('puts a tool under every value of a list attribute', () => {
        const tree = generateTreeObject([filter('Abilities'), filter('Name')], tools, Normalize);
        expect(names(child(tree, 'Convert')?.children)).toEqual(['A']);
        expect(names(child(tree, 'Generate')?.children)).toEqual(['A', 'B']);
    });

    it('groups deeper levels only by the tools of their branch', () => {
        const tree = generateTreeObject([filter('Abilities'), filter('Languages')], tools, Normalize);
        expect(names(child(tree, 'Convert')?.children)).toEqual(['Go', 'Java', 'Npm']);
        expect(names(child(tree, 'Generate')?.children)).toEqual(['Go', 'Java', 'Npm', UNSPECIFIED]);
    });

    it('keeps tools with an empty list as "Unspecified" instead of dropping them', () => {
        const tree = generateTreeObject([filter('Languages'), filter('Name')], tools, Normalize);
        expect(names(child(tree, UNSPECIFIED)?.children)).toEqual(['B']);
    });

    it('creates one node per value even if the data lists a value twice', () => {
        const tree = generateTreeObject([filter('Abilities'), filter('Name')], [tool({ Name: 'C', Abilities: ['Generate', 'Generate'] })], Normalize);
        expect(names(tree.children)).toEqual(['Generate']);
        expect(names(child(tree, 'Generate')?.children)).toEqual(['C']);
    });

    it('leaves out tools that do not have the attribute at all', () => {
        const incomplete = { ...tool({ Name: 'D' }), Publisher: undefined } as unknown as Tool;
        const tree = generateTreeObject([filter('Publisher')], [...tools, incomplete], Normalize);
        expect(names(tree.children)).toEqual(['pub']);
    });

    it('does not mutate its input', () => {
        generateTreeObject([filter('Abilities'), filter('Languages')], tools, Normalize);
        expect(tools[0].Abilities).toEqual(['Generate', 'Convert']);
        expect(tools[1].Languages).toEqual([]);
    });

    it('returns an empty tree when no filter is enabled', () => {
        expect(generateTreeObject([filter('Name', false)], tools, Normalize).children).toEqual([]);
    });
});

describe('generateTreeObject in Aggregate mode', () => {
    it('combines list values so each tool appears once per level', () => {
        const tree = generateTreeObject([filter('Abilities'), filter('Name')], tools, Aggregate);
        expect(names(tree.children)).toEqual(['Generate-Convert', 'Generate']);
        expect(names(child(tree, 'Generate-Convert')?.children)).toEqual(['A']);
        expect(names(child(tree, 'Generate')?.children)).toEqual(['B']);
    });

    it('shows an empty list as "Unspecified"', () => {
        const tree = generateTreeObject([filter('Languages')], tools, Aggregate);
        expect(names(tree.children)).toEqual(['Go-Java-Npm', UNSPECIFIED]);
    });
});
