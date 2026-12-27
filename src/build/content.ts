// Shapes of the records in content/. src/build/publication.ts loads them and checks them.
export interface Term {
    id: string;
    name: string;
    meaning: string;
    example: string;
}
export interface Technology extends Term {
    url?: string;
}
export interface TopicRecord {
    terms?: Term[];
    focus?: string[];
}
// The title, question and introduction come from the topic's Markdown file.
export interface Topic extends TopicRecord {
    title: string;
    question: string;
    intro: string;
}
export interface Part {
    title: string;
    intro: string;
    topics: string[];
}
export type Relation = [from: string, label: string, to: string];
export type Comparison = [title: string, note: string, ...ids: string[]];
export interface Routes {
    requires: Record<string, string[]>;
    goals: Record<string, string[]>;
}
export type Depth = Record<string, [simple: string, formal: string]>;
// Three [illustration, label] pairs for each topic.
export type Plates = Record<string, string[][]>;

// What the build puts into an edition's page script.
export interface PageData {
    relations: Relation[];
    paths: Record<string, string[]>;
    depth: Depth;
    // SVG markup by diagram name.
    diagrams: Record<string, string>;
}

// The files that the build reads as JSON, by name.
export interface Content {
    topics: Record<string, TopicRecord>;
    path: Part[];
    technologies: Record<string, Technology[]>;
    comparisons: Comparison[];
    axes: Record<string, string[]>;
    relations: Relation[];
    routes: Routes;
    depth: Depth;
}
