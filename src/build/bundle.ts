import type { PageData } from './content.ts';

// One minified classic script for each browser entry, so that pages also work when opened from disk.
export async function bundle(entry: string, data?: PageData) {
    let filled = false;
    const result = await Bun.build({
        entrypoints: [entry],
        format: 'iife',
        minify: true,
        target: 'browser',
        sourcemap: 'none',
        throw: false,
        plugins: [
            {
                name: 'page-data',
                setup(build) {
                    build.onLoad({ filter: /[\\/]src[\\/]browser[\\/]data\.ts$/ }, () => {
                        if (!data) throw Error(entry + ' gets no page data');
                        filled = true;
                        const lines = Object.entries(data).map(
                            ([name, value]) => `export const ${name} = ${JSON.stringify(value)};`,
                        );
                        return { loader: 'js', contents: lines.join('\n') };
                    });
                },
            },
        ],
    });
    if (!result.success)
        throw Error(`Failed to bundle ${entry}\n${result.logs.map(String).join('\n')}`);
    // Without this, a filter that stopped matching would ship the empty data.
    if (data && !filled) throw Error(entry + ' did not load the page data');
    const [output] = result.outputs;
    if (!output) throw Error('No script for ' + entry);
    return output.text();
}
