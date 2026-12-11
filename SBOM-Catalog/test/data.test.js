/*
Validates public/data.yaml and the assets in public/ so broken contributions fail `npm test`.
The allowed values are read from the Yamale schema in schemas/data.yaml, which stays the
single source of truth (only the validators used there are supported: str, enum, list, subset).
 */
import fs from 'fs';
import path from 'path';
import { load } from 'js-yaml';
import { describe, expect, it } from 'vitest';

const data = load(fs.readFileSync(path.resolve('public/data.yaml'), 'utf8'));
const filters = load(fs.readFileSync(path.resolve('public/filters.yaml'), 'utf8'));
const schema = parseSchema(fs.readFileSync(path.resolve('schemas/data.yaml'), 'utf8'));

/** Turns the `data_item:` block of the Yamale schema into { key: { kind, values, allowEmpty } }. */
function parseSchema(text) {
    const block = text.split('data_item:')[1];
    const rules = {};
    for (const line of block.split('\n')) {
        const match = line.match(/^\s+(\w+):\s*(\w+)\((.*)\)\s*$/);
        if (!match) continue;
        const [, key, kind, args] = match;
        const values = /enum\(/.test(args) || kind === 'enum'
            ? [...args.matchAll(/'([^']*)'/g)].map(m => m[1])
            : null;
        rules[key] = { kind, values, allowEmpty: /allow_empty=True/.test(args) };
    }
    return rules;
}

function problemsFor(entry) {
    const problems = [];
    for (const [key, rule] of Object.entries(schema)) {
        const value = entry[key];
        if (rule.kind === 'str' || rule.kind === 'enum') {
            if (typeof value !== 'string' || value.trim() === '') {
                problems.push(`${key} must be a non-empty string`);
            } else if (rule.values && !rule.values.includes(value)) {
                problems.push(`${key} "${value}" is not one of: ${rule.values.join(', ')}`);
            }
        } else {
            if (!Array.isArray(value)) {
                problems.push(`${key} must be a list (use [] if empty)`);
                continue;
            }
            if (value.length === 0 && !rule.allowEmpty) problems.push(`${key} must not be empty`);
            if (new Set(value).size !== value.length) problems.push(`${key} contains duplicates`);
            for (const item of value) {
                if (typeof item !== 'string') problems.push(`${key} item ${JSON.stringify(item)} must be a string`);
                else if (rule.values && !rule.values.includes(item)) {
                    problems.push(`${key} item "${item}" is not one of: ${rule.values.join(', ')}`);
                }
            }
        }
    }
    for (const key of Object.keys(entry)) {
        if (!(key in schema)) problems.push(`unknown key "${key}"`);
    }
    if (typeof entry.Link === 'string' && !/^https?:\/\//.test(entry.Link)) {
        problems.push(`Link must be an http(s) URL`);
    }
    return problems;
}

describe('public/data.yaml', () => {
    it('is a non-empty list', () => {
        expect(Array.isArray(data)).toBe(true);
        expect(data.length).toBeGreaterThan(0);
    });

    it('matches schemas/data.yaml', () => {
        const report = data
            .map(entry => [entry.Name, problemsFor(entry)])
            .filter(([, problems]) => problems.length > 0)
            .map(([name, problems]) => `${name}: ${problems.join('; ')}`);
        expect(report).toEqual([]);
    });

    it('has unique names (case-insensitive, names are used as logo file names and URL ids)', () => {
        const seen = new Map();
        const duplicates = [];
        for (const { Name } of data) {
            const key = String(Name).toLowerCase();
            if (seen.has(key)) duplicates.push(`${seen.get(key)} / ${Name}`);
            seen.set(key, Name);
        }
        expect(duplicates).toEqual([]);
    });
});

describe('public/filters.yaml', () => {
    it('only refers to attributes defined in the schema', () => {
        const unknown = filters.map(f => f.name).filter(name => !(name in schema));
        expect(unknown).toEqual([]);
    });
});

describe('public assets', () => {
    // Files that differ only in case collide on macOS/Windows checkouts and on case-insensitive hosts.
    it.each(['public/logos', 'public/descriptions'])('%s has no file names that differ only in case', dir => {
        const seen = new Map();
        const collisions = [];
        for (const file of fs.readdirSync(path.resolve(dir))) {
            const key = file.toLowerCase();
            if (seen.has(key)) collisions.push(`${seen.get(key)} / ${file}`);
            seen.set(key, file);
        }
        expect(collisions).toEqual([]);
    });

    it('logos are PNG files (plus the letter fallback SVGs)', () => {
        const unexpected = fs.readdirSync(path.resolve('public/logos'))
            .filter(file => !file.endsWith('.png') && !/^[a-z]-solid\.svg$/.test(file));
        expect(unexpected).toEqual([]);
    });
});
