// Types of the joined data that pages use. src/build/schema.ts holds the records and their types,
// and src/build/resolve.ts loads them, checks them and joins them.
import type { Depth } from './schema.ts';

// A placement with its concept and examples joined, as readers see it.
export interface Entry {
    id: string;
    concept: string;
    topic: string;
    name: string;
    meaning: string;
    example: string;
    clarification?: string;
    depth?: string;
}
// One statement as the concept panel of a placement shows it.
export interface Link {
    wording: string;
    // The placement ID of the neighbor.
    other: string;
    // True if the panel's concept is the subject.
    outgoing: boolean;
}

// What the build puts into an edition's page script.
export interface PageData {
    // By placement ID.
    links: Record<string, Link[]>;
    // Aliases and unqualified names by placement ID, for search.
    otherNames: Record<string, string[]>;
    paths: Record<string, string[]>;
    depth: Depth;
    // SVG markup by diagram name.
    diagrams: Record<string, string>;
}
