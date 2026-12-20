/* CDN assets are deliberately optional. Nothing in the glossary or exercises depends on WebGL. */
(() => {
    'use strict';
    const CDN = 'https://cdn.3dassets.dev/assets/';
    const PACK = 'https://3dassets.dev/packs/bakery-and-cafe';
    const ASSETS = {
        bar: {
            id: 22245,
            label: 'Working coffee bar',
            url: 'https://3dassets.dev/assets/bakery-and-cafe-coffee-bar-50be8d5d-starter-scene',
        },
        espresso: {
            id: 22107,
            label: 'Espresso machine',
            url: 'https://3dassets.dev/assets/bakery-and-cafe-espresso-machine-3-group-eded22e9',
        },
        grinder: {
            id: 22111,
            label: 'Coffee grinder',
            url: 'https://3dassets.dev/assets/bakery-and-cafe-grinder-on-demand-4bcd3bea',
        },
        fridge: {
            id: 22114,
            label: 'Milk fridge',
            url: 'https://3dassets.dev/assets/bakery-and-cafe-milk-fridge-undercounter-f263582d',
        },
        till: {
            id: 22127,
            label: 'Till and order terminal',
            url: 'https://3dassets.dev/assets/bakery-and-cafe-till-position-pos-c1a7e19c',
        },
        pastry: {
            id: 22151,
            label: 'Pastry display',
            url: 'https://3dassets.dev/assets/bakery-and-cafe-pastry-case-curved-6d0166af',
        },
        cup: { id: 22230, label: 'Cup and saucer', url: PACK },
        demitasse: { id: 22231, label: 'Espresso cup', url: PACK },
        croissant: {
            id: 22239,
            label: 'Croissant',
            url: 'https://3dassets.dev/assets/bakery-and-cafe-croissant-1092fb93',
        },
    };
    const $ = (selector, root = document) => root.querySelector(selector);
    const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
    const dialog = $('#cafe-3d-dialog');
    const stage = $('#cafe-3d-stage');
    const select = $('#cafe-asset-select');
    const status = $('#cafe-3d-status');
    const note = $('#cafe-style-note');
    const source = $('#cafe-asset-source');
    // A single, cached model source; no repeated downloads for each chapter.
    let runtime,
        runtimeFailureAt = 0;
    const modelCache = new Map();
    const darkMode = () =>
        getComputedStyle(document.documentElement).colorScheme.includes('dark') &&
        getComputedStyle(document.documentElement)
            .getPropertyValue('--ink')
            .trim()
            .toLowerCase() !== '#191919';
    function deadline(p, ms, label) {
        let timer;
        return Promise.race([
            p,
            new Promise((_, reject) => {
                timer = setTimeout(() => reject(new Error(label)), ms);
            }),
        ]).finally(() => clearTimeout(timer));
    }
    async function engine() {
        if (!runtime) {
            if (Date.now() - runtimeFailureAt < 5000)
                throw Error('The 3D renderer is not available.');
            runtime = deadline(
                Promise.all([
                    import('three'),
                    import('three/addons/loaders/GLTFLoader.js'),
                    import('three/addons/controls/OrbitControls.js'),
                ]),
                18000,
                'The 3D libraries could not be loaded.',
            )
                .then(([THREE, { GLTFLoader }, { OrbitControls }]) => ({
                    THREE,
                    GLTFLoader,
                    OrbitControls,
                }))
                .catch((e) => {
                    runtime = null;
                    runtimeFailureAt = Date.now();
                    throw e;
                });
        }
        return runtime;
    }
    async function loadAsset(key) {
        if (!Object.hasOwn(ASSETS, key)) throw Error('Unknown café object');
        if (!modelCache.has(key)) {
            const promise = (async () => {
                const { GLTFLoader } = await engine();
                const url = `${CDN}${ASSETS[key].id}/v1/model.glb`;
                const response = await fetch(url, {
                    mode: 'cors',
                    signal: AbortSignal.timeout(20000),
                });
                if (!response.ok) throw Error('Asset download failed');
                const data = await response.arrayBuffer();
                const gltf = await deadline(
                    new GLTFLoader().parseAsync(data, url.slice(0, url.lastIndexOf('/') + 1)),
                    18000,
                    'Model decoding failed.',
                );
                return gltf.scene;
            })().catch((error) => {
                modelCache.delete(key);
                throw error;
            });
            modelCache.set(key, promise);
        }
        return modelCache.get(key);
    }
    const styles = {
        clay: 'Clay uses matte, monochrome surfaces and lighting to emphasize the shape of the object.',
        edges: 'Edges adds visible crease lines to solid surfaces. It leaves out most coplanar triangle edges.',
        wire: 'Wireframe shows the triangle mesh, including internal and hidden edges. The geometry stays exactly the same.',
    };
    function makeScene(THREE, original, mode, dark, aspect, isPreview) {
        const scene = new THREE.Scene();
        const model = original.clone(true);
        const initial = new THREE.Box3().setFromObject(model);
        if (initial.isEmpty()) throw Error('The asset has no geometry.');
        const center = initial.getCenter(new THREE.Vector3());
        const size = initial.getSize(new THREE.Vector3());
        const scale = 3 / Math.max(size.x, size.y, size.z, 0.001);
        const group = new THREE.Group();
        model.position.sub(center);
        group.add(model);
        group.scale.setScalar(scale);
        scene.add(group);
        const clay = new THREE.MeshStandardMaterial({
            color: dark ? 0xaaaaaa : 0xe7e7e7,
            roughness: 0.92,
            metalness: 0,
            side: THREE.DoubleSide,
        });
        const edgesMat = new THREE.LineBasicMaterial({
            color: dark ? 0x343434 : 0x363636,
            transparent: true,
            opacity: 0.72,
            depthTest: true,
            depthWrite: false,
        });
        const wire = new THREE.MeshBasicMaterial({
            color: dark ? 0xe5e5e5 : 0x363636,
            wireframe: true,
            transparent: true,
            opacity: 0.68,
            depthWrite: false,
            side: THREE.DoubleSide,
        });
        const edgeGeometry = [];
        const meshes = [];
        model.traverse((object) => {
            if (object.isMesh && object.geometry) meshes.push(object);
        });
        for (const mesh of meshes) {
            mesh.material = mode === 'wire' ? wire : clay;
            if (mode === 'clay') {
                mesh.castShadow = true;
                mesh.receiveShadow = true;
            }
            if (mode === 'edges') {
                const geo = new THREE.EdgesGeometry(mesh.geometry, 24);
                edgeGeometry.push(geo);
                const line = new THREE.LineSegments(geo, edgesMat);
                line.renderOrder = 2;
                mesh.add(line);
            }
        }
        scene.add(new THREE.HemisphereLight(0xffffff, 0x727272, 2.0));
        const key = new THREE.DirectionalLight(0xffffff, 2.5);
        key.position.set(-4, 7, 5);
        scene.add(key);
        const fill = new THREE.DirectionalLight(0xffffff, 0.7);
        fill.position.set(5, 3, -4);
        scene.add(fill);
        // Orthographic, fit geometry in the actual frame (including mobile aspect ratios).
        const bounds = new THREE.Box3().setFromObject(group);
        let shadowPlane;
        if (mode === 'clay') {
            key.castShadow = true;
            key.shadow.mapSize.set(1024, 1024);
            Object.assign(key.shadow.camera, {
                left: -4,
                right: 4,
                top: 4,
                bottom: -4,
                near: 0.1,
                far: 20,
            });
            key.shadow.bias = -0.0005;
            key.shadow.normalBias = 0.015;
            key.shadow.camera.updateProjectionMatrix();
            shadowPlane = new THREE.Mesh(
                new THREE.PlaneGeometry(10, 10),
                new THREE.ShadowMaterial({ opacity: dark ? 0.22 : 0.19, depthWrite: false }),
            );
            shadowPlane.rotation.x = -Math.PI / 2;
            shadowPlane.position.y = bounds.min.y - 0.015;
            shadowPlane.receiveShadow = true;
            scene.add(shadowPlane);
        }
        const radius = Math.max(bounds.getBoundingSphere(new THREE.Sphere()).radius, 0.2);
        const height = (2.24 * radius) / Math.min(aspect, 1);
        const camera = new THREE.OrthographicCamera(
            (-height * aspect) / 2,
            (height * aspect) / 2,
            height / 2,
            -height / 2,
            0.01,
            80,
        );
        camera.position.set(5.6, 4.35, 6.1);
        camera.lookAt(0, 0, 0);
        if (isPreview) camera.zoom = 1.05;
        camera.updateProjectionMatrix();
        return {
            scene,
            camera,
            group,
            radius,
            height,
            aspect,
            dispose() {
                edgeGeometry.forEach((g) => g.dispose());
                clay.dispose();
                edgesMat.dispose();
                wire.dispose();
                if (shadowPlane) {
                    shadowPlane.geometry.dispose();
                    shadowPlane.material.dispose();
                    key.shadow.dispose?.();
                }
            },
        };
    }
    function createRenderer(THREE, snapshot = false) {
        const r = new THREE.WebGLRenderer({
            alpha: true,
            antialias: true,
            preserveDrawingBuffer: snapshot,
            powerPreference: 'low-power',
        });
        r.setClearColor(0x000000, 0);
        r.outputColorSpace = THREE.SRGBColorSpace;
        r.shadowMap.enabled = true;
        r.shadowMap.type = THREE.PCFSoftShadowMap;
        r.toneMapping = THREE.ACESFilmicToneMapping;
        r.toneMappingExposure = 1;
        r.setPixelRatio(snapshot ? 1 : Math.min(devicePixelRatio || 1, 2));
        return r;
    }
    // Live 3D uses its own renderer. The rest of the document remains entirely static.
    let renderer,
        controls,
        current,
        currentOriginal,
        currentKey = 'bar',
        mode = 'edges',
        generation = 0,
        previousFocus = null;
    function updateMode() {
        $$('[data-cafe-style]').forEach((b) =>
            b.setAttribute('aria-pressed', String(b.dataset.cafeStyle === mode)),
        );
        note.textContent = styles[mode];
    }
    function draw() {
        if (dialog.open && current && renderer) renderer.render(current.scene, current.camera);
    }
    function resize() {
        if (!renderer || !current || !dialog.open) return;
        const w = Math.max(1, stage.clientWidth),
            h = Math.max(1, stage.clientHeight),
            a = w / h;
        const height = (2.24 * current.radius) / Math.min(a, 1);
        Object.assign(current.camera, {
            left: (-height * a) / 2,
            right: (height * a) / 2,
            top: height / 2,
            bottom: -height / 2,
        });
        current.camera.updateProjectionMatrix();
        renderer.setSize(w, h, false);
        draw();
    }
    const resizeObserver = 'ResizeObserver' in window ? new ResizeObserver(resize) : null;
    resizeObserver?.observe(stage);
    function clearCurrent() {
        controls?.dispose();
        controls = null;
        current?.dispose();
        current = null;
    }
    function failView(message) {
        clearCurrent();
        if (renderer) renderer.domElement.hidden = true;
        stage.dataset.state = 'error';
        status.replaceChildren(document.createTextNode(message + ' '));
        const a = document.createElement('a');
        a.href = ASSETS[currentKey].url;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        a.textContent = 'View the original asset';
        status.append(a);
        status.hidden = false;
        $('#cafe-reset').disabled = true;
    }
    async function rebuild(keepCamera = false) {
        if (!currentOriginal || !dialog.open) return;
        const token = generation;
        try {
            const { THREE, OrbitControls } = await engine();
            if (token !== generation || !dialog.open) return;
            const old =
                keepCamera && current
                    ? {
                          position: current.camera.position.clone(),
                          zoom: current.camera.zoom,
                          target: controls?.target.clone(),
                      }
                    : null;
            clearCurrent();
            if (!renderer) {
                renderer = createRenderer(THREE);
                const canvas = renderer.domElement;
                canvas.tabIndex = 0;
                canvas.setAttribute(
                    'aria-label',
                    '3D model. Drag or use arrow keys to rotate; plus and minus zoom.',
                );
                stage.prepend(canvas);
                canvas.addEventListener('webglcontextlost', (e) => {
                    e.preventDefault();
                    renderer?.dispose();
                    renderer = null;
                    canvas.remove();
                    failView('The 3D graphics context was lost. Reopen the viewer to try again.');
                });
                canvas.addEventListener('keydown', (event) => {
                    if (!current || !controls) return;
                    const k = event.key;
                    if (
                        ![
                            'ArrowLeft',
                            'ArrowRight',
                            'ArrowUp',
                            'ArrowDown',
                            '+',
                            '=',
                            '-',
                            '0',
                        ].includes(k)
                    )
                        return;
                    event.preventDefault();
                    const camera = current.camera;
                    if (k === '0') {
                        resetCamera();
                        return;
                    }
                    if (k === '+' || k === '=' || k === '-') {
                        camera.zoom = Math.min(
                            4,
                            Math.max(0.5, camera.zoom * (k === '-' ? 0.86 : 1.16)),
                        );
                        camera.updateProjectionMatrix();
                    } else {
                        const offset = camera.position.clone().sub(controls.target);
                        const spherical = new THREE.Spherical().setFromVector3(offset);
                        if (k === 'ArrowLeft') spherical.theta -= 0.15;
                        if (k === 'ArrowRight') spherical.theta += 0.15;
                        if (k === 'ArrowUp') spherical.phi = Math.max(0.12, spherical.phi - 0.12);
                        if (k === 'ArrowDown')
                            spherical.phi = Math.min(Math.PI - 0.12, spherical.phi + 0.12);
                        offset.setFromSpherical(spherical);
                        camera.position.copy(controls.target).add(offset);
                    }
                    controls.update();
                    draw();
                });
            }
            current = makeScene(
                THREE,
                currentOriginal,
                mode,
                darkMode(),
                stage.clientWidth / Math.max(1, stage.clientHeight),
                false,
            );
            controls = new OrbitControls(current.camera, renderer.domElement);
            controls.enableDamping = false;
            controls.enablePan = false;
            controls.minZoom = 0.55;
            controls.maxZoom = 4;
            controls.minPolarAngle = 0.12;
            controls.maxPolarAngle = Math.PI - 0.12;
            if (old) {
                current.camera.position.copy(old.position);
                current.camera.zoom = old.zoom;
                current.camera.updateProjectionMatrix();
                if (old.target) controls.target.copy(old.target);
            }
            controls.update();
            controls.addEventListener('change', draw);
            stage.dataset.state = 'ready';
            renderer.domElement.hidden = false;
            status.hidden = true;
            $('#cafe-reset').disabled = false;
            resize();
        } catch (e) {
            if (token === generation) failView('This browser could not render the 3D model.');
        }
    }
    async function selectAsset(key) {
        if (!Object.hasOwn(ASSETS, key)) return;
        const token = ++generation;
        currentKey = key;
        currentOriginal = null;
        clearCurrent();
        select.value = key;
        source.href = ASSETS[key].url;
        source.textContent = ASSETS[key].label + ' · 3DAssets.dev';
        if (renderer) renderer.domElement.hidden = true;
        stage.dataset.state = 'loading';
        status.textContent = 'Loading ' + ASSETS[key].label.toLowerCase() + '…';
        status.hidden = false;
        $('#cafe-reset').disabled = true;
        try {
            const original = await loadAsset(key);
            if (token !== generation || !dialog.open) return;
            currentOriginal = original;
            await rebuild();
        } catch (e) {
            console.warn(e);
            if (token === generation && dialog.open)
                failView(
                    '3D is unavailable. Check your connection; the original drawings and all exercises still work.',
                );
        }
    }
    function resetCamera() {
        if (!current || !controls) return;
        current.camera.position.set(5.6, 4.35, 6.1);
        current.camera.zoom = 1;
        current.camera.updateProjectionMatrix();
        controls.target.set(0, 0, 0);
        controls.update();
        draw();
    }
    function openViewer(key, button) {
        previousFocus = button;
        mode = key === 'bar' ? 'clay' : 'edges';
        updateMode();
        if (!dialog.open) dialog.showModal();
        selectAsset(key);
        $('#cafe-3d-close').focus();
    }
    $$('[data-cafe-open]').forEach((b) =>
        b.addEventListener('click', () => openViewer(b.dataset.cafeOpen, b)),
    );
    $$('[data-cafe-style]').forEach((b) =>
        b.addEventListener('click', () => {
            mode = b.dataset.cafeStyle;
            updateMode();
            rebuild(true);
        }),
    );
    select.addEventListener('change', () => selectAsset(select.value));
    $('#cafe-reset').addEventListener('click', resetCamera);
    $('#cafe-3d-close').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', (event) => {
        if (event.target === dialog) {
            const r = dialog.getBoundingClientRect();
            if (
                event.clientX < r.left ||
                event.clientX > r.right ||
                event.clientY < r.top ||
                event.clientY > r.bottom
            )
                dialog.close();
        }
    });
    dialog.addEventListener('close', () => {
        generation++;
        clearCurrent();
        currentOriginal = null;
        if (renderer) renderer.domElement.hidden = true;
        previousFocus?.focus();
    });
    function themeChanged() {
        if (dialog.open && currentOriginal) rebuild(true);
    }
    new MutationObserver(themeChanged).observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['data-theme'],
    });
    matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', themeChanged);
    updateMode();
})();
