// Resolve only files present in the static build. Never expose the source tree.
export function serve({ port = 4173, hostname = '127.0.0.1' } = {}) {
    const root = import.meta.dir + '/../dist';
    const files = new Map();
    for (const path of new Bun.Glob('**/*').scanSync({ cwd: root, onlyFiles: true })) {
        files.set('/' + path, Bun.file(root + '/' + path));
    }
    if (!files.has('/index.html')) throw Error('Run bun run build before starting the server.');
    files.set('/', files.get('/index.html'));
    return Bun.serve({
        hostname,
        port,
        fetch(request) {
            if (!['GET', 'HEAD'].includes(request.method))
                return new Response(null, { status: 405, headers: { Allow: 'GET, HEAD' } });
            const file = files.get(new URL(request.url).pathname);
            return file ? new Response(file) : new Response('Not found', { status: 404 });
        },
    });
}

if (import.meta.main) {
    const server = serve({ port: Number(Bun.env.PORT ?? 4173), hostname: Bun.env.HOST });
    console.log('Modeling Atlas', server.url.href);
}
