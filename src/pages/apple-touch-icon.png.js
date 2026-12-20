import sharp from 'sharp';
export async function GET() {
    const png = await sharp('public/favicon.svg', {density: 540}).resize(180,180)
        .flatten({background:'#191919'}).png().toBuffer();
    return new Response(png, {headers: {'Content-Type':'image/png'}});
}
