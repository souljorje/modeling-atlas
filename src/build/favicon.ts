import sharp from 'sharp';
export const sizes = [16, 32, 48];

// Transparent corners for browser tabs. Home screens mask a full square themselves.
export function favicon(size: number, { square = false } = {}) {
    const image = sharp('public/favicon.svg', { density: Math.max(72, (72 * size) / 32) }).resize(
        size,
        size,
    );
    return (square ? image.flatten({ background: '#191919' }) : image).png().toBuffer();
}

// An ICO file is a directory of images. Every current browser and crawler accepts PNG entries.
export async function ico() {
    const images = await Promise.all(sizes.map((size) => favicon(size)));
    const directory = Buffer.alloc(6 + 16 * images.length);
    directory.writeUInt16LE(1, 2);
    directory.writeUInt16LE(images.length, 4);
    let offset = directory.length;
    images.forEach((image, i) => {
        const entry = 6 + 16 * i;
        directory.writeUInt8(sizes[i], entry);
        directory.writeUInt8(sizes[i], entry + 1);
        directory.writeUInt16LE(1, entry + 4);
        directory.writeUInt16LE(32, entry + 6);
        directory.writeUInt32LE(image.length, entry + 8);
        directory.writeUInt32LE(offset, entry + 12);
        offset += image.length;
    });
    return Buffer.concat([directory, ...images]);
}
