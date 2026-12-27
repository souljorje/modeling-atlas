// Types of the content. src/build/resolve.ts loads the records in content/, checks them and joins them.

// One meaning. Its ID never names a topic.
export interface Concept {
    id: string;
    name: string;
    definition: string;
    aliases?: string[];
    // Sets apart the meanings of one name.
    qualifier?: string;
}
// One concept in one topic.
export interface Placement {
    id: string;
    concept: string;
    topic: string;
    order: number;
    examples: string[];
    leadIn?: string;
}
export interface Example {
    id: string;
    domain: 'cafe';
    text: string;
    roles?: Record<string, string>;
}
// Two concept IDs, linked by a relation type.
export interface Statement {
    subject: string;
    type: string;
    object: string;
}
export interface RelationType {
    id: string;
    meaning: string;
    // Read from the subject to the object.
    wording: string;
    // Read from the object to the subject.
    reverseWording: string;
}
export interface Source {
    id: string;
    title: string;
    url: string;
}
export interface Technology {
    id: string;
    name: string;
    meaning: string;
    example: string;
    source?: string;
}
// The IDs in focus are placement IDs.
export interface TopicRecord {
    focus?: string[];
}
export interface Part {
    title: string;
    intro: string;
    topics: string[];
}
// The IDs after the title and the note are placement IDs.
export type Comparison = [title: string, note: string, ...ids: string[]];
export interface Routes {
    requires: Record<string, string[]>;
    goals: Record<string, string[]>;
}
export type Depth = Record<string, [simple: string, formal: string]>;
// Three [illustration, label] pairs for each topic.
export type Plates = Record<string, string[][]>;

// A placement with its concept and examples joined, as readers see it.
export interface Entry {
    id: string;
    concept: string;
    topic: string;
    name: string;
    meaning: string;
    example: string;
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

// The files that the build reads as JSON, by name.
export interface Content {
    concepts: Concept[];
    placements: Placement[];
    examples: Example[];
    statements: Statement[];
    'relation-types': RelationType[];
    sources: Source[];
    technologies: Record<string, Technology[]>;
    topics: Record<string, TopicRecord>;
    path: Part[];
    comparisons: Comparison[];
    axes: Record<string, string[]>;
    routes: Routes;
    depth: Depth;
    plates: Plates;
}
