"""Build G6.1 candidate assets from immutable approved originals.
Run from repository root: python production/world-integration/prepare_world.py
Requires Pillow, numpy, opencv-python-headless. No network or application build.
"""
from pathlib import Path
import hashlib, json
import numpy as np
import cv2
from PIL import Image, ImageCms, ImageFilter, ImageDraw
from io import BytesIO

root=Path(__file__).resolve().parents[2]
assets=root/'assets'
proof=Path(__file__).resolve().parent
source=assets/'architecture/originals/ab_arc_rosewater-fountain_map_v01.jpeg'
out=assets/'architecture/masters/ab_arc_rosewater-fountain_map_v01.png'
web=assets/'architecture/web/ab_arc_rosewater-fountain_map_v01_512.webp'
for p in (out,web):
    p.parent.mkdir(parents=True,exist_ok=True)
a=np.asarray(Image.open(source).convert('RGB')).astype(np.float32)
h,w=a.shape[:2]
white=(a.min(axis=2)>=239)&((a.max(axis=2)-a.min(axis=2))<=18)
# Select near-white components connected to any canvas edge; preserve reflective water.
n,labels,stats,_=cv2.connectedComponentsWithStats(white.astype('uint8'),8)
edge=np.unique(np.concatenate((labels[0,:],labels[-1,:],labels[:,0],labels[:,-1])))
bg=np.isin(labels,edge[edge!=0])
# Enclosed white openings in upper ornament only.
for i in range(1,n):
    x,y,ww,hh,area=stats[i]
    if y+hh<.27*h and area>70:
        bg |= labels==i
mask=Image.fromarray(np.where(bg,0,255).astype('uint8'),'L')
soft=np.asarray(mask.filter(ImageFilter.GaussianBlur(.65))).astype(np.float32)/255
alpha=soft.copy()
alpha[bg&(soft<.25)]=0
alpha[~bg&(soft>.96)]=1
rgb=np.clip((a-255*(1-alpha[...,None]))/np.maximum(alpha[...,None],.01),0,255)
rgba=np.dstack((rgb,alpha*255)).astype('uint8')
rgba[alpha==0,:3]=0
cut=Image.fromarray(rgba,'RGBA').resize((1024,1024),Image.Resampling.LANCZOS)
icc=ImageCms.ImageCmsProfile(ImageCms.createProfile('sRGB')).tobytes()
cut.save(out,icc_profile=icc,optimize=True)
small_full=cut.resize((512,512),Image.Resampling.LANCZOS)
small_full.save(web,lossless=True,method=6,icc_profile=icc)
original_web_bytes=web.stat().st_size
web_variant='full color lossless'
# Preserve exact alpha; test palette-reduced RGB only for the small web derivative.
# A lossless WebP encodes the reduced palette exactly, not the original master pixels.
if original_web_bytes>150000:
    full=np.array(small_full)
    visible=full[:,:,3]>32
    for colors in (256,192,128,96,64):
        reduced=small_full.convert('RGB').quantize(colors=colors,method=Image.Quantize.MEDIANCUT,dither=Image.Dither.NONE).convert('RGBA')
        reduced.putalpha(small_full.getchannel('A'))
        arr=np.array(reduced)
        arr[arr[:,:,3]==0,:3]=0
        candidate=Image.fromarray(arr,'RGBA')
        mae=float(np.abs(arr[:,:,:3].astype(float)-full[:,:,:3])[visible].mean())
        buf=BytesIO()
        candidate.save(buf,format='WEBP',lossless=True,method=6,icc_profile=icc)
        if len(buf.getvalue())<=150000 and mae<=8:
            web.write_bytes(buf.getvalue())
            web_variant=f'palette-reduced RGB ({colors} colors), exact alpha, lossless WebP, RGB MAE {mae:.2f}'
            break
# Save comparison at native small export size for actual inspection.
web_check=Image.new('RGB',(1024,512),'#d7b783')
for i,im in enumerate((small_full,Image.open(web).convert('RGBA'))):
    web_check.paste(im,(i*512,0),im)
web_check.save(proof/'fountain-web-comparison.jpg',quality=94)
assert cut.size==(1024,1024) and cut.getchannel('A').getextrema()==(0,255)
check=Image.new('RGB',(1024,512),'#f4e8d2')
check.paste('#23382e',(512,0,1024,512))
small=cut.resize((480,480),Image.Resampling.LANCZOS)
for x in (16,528):
    check.paste(small,(x,16),small)
check.save(proof/'fountain-alpha-proof.jpg',quality=92)
mapim=Image.open(assets/'maps/masters/ab_map_crimson-labyrinth_map_v02.png').convert('RGB')
assert mapim.size==(2048,2048)
box=(136,108,285,264)
anchor=(211,263)
W=round((box[2]-box[0])/800*2048)
X=round(anchor[0]/800*2048-W/2)
Y=round(anchor[1]/800*2048-W)
# Standalone anchor diagnostic; deliberately do not overlay a second fountain on the baked map.
board=Image.new('RGBA',(2048,2048),'#a8a28b')
board.alpha_composite(cut.resize((W,W),Image.Resampling.LANCZOS),(X,Y))
board.thumbnail((800,800))
board.convert('RGB').save(proof/'fountain-anchor-proof.jpg',quality=91)
mapim.resize((320,320),Image.Resampling.LANCZOS).save(proof/'map-320.png')
result={
    'asset_id':'AB-ARC-RWF-001',
    'status':'technical candidate; visual contact and camera alignment pending',
    'master':str(out.relative_to(root)),
    'web':str(web.relative_to(root)),
    'dimensions':list(cut.size),
    'alpha_extrema':list(cut.getchannel('A').getextrema()),
    'master_sha256':hashlib.sha256(out.read_bytes()).hexdigest(),
    'web_bytes':web.stat().st_size,
    'web_target_bytes':150000,
    'original_web_bytes':original_web_bytes,
    'web_variant':web_variant,
    'observed_baked_bbox_normalized':[round(n/800,5) for n in box],
    'observed_contact_normalized':[round(n/800,5) for n in anchor],
    'candidate_overlay_rect_normalized':[round(n/2048,5) for n in (X,Y,W,W)],
    'limitations':['White matte isolation is a candidate; edge QA required.',
        'Map and standalone fountain have different apparent elevation; exact fit unproven.',
        'No neutral pixel-aligned foundation or occlusion mask exists.']
}
(proof/'fountain-qa.json').write_text(json.dumps(result,indent=2)+'\n')
print(json.dumps(result,indent=2))


# G6.1 revision 02: preserve approved source; export and test an independent composition.
terrain_source=root/'assets/foundation/originals/ab_fnd_water-fire_map_v02.jpeg'
terrain_master=root/'assets/foundation/masters/ab_fnd_water-fire_map_v02.png'
terrain_web=root/'assets/foundation/web/ab_fnd_water-fire_map_v02_1024.webp'
for path in (terrain_master,terrain_web):
    path.parent.mkdir(parents=True,exist_ok=True)
source_bytes=terrain_source.read_bytes()
assert hashlib.sha256(source_bytes).hexdigest()=='68f4ab890e5451b97dcd007f75c6d637abc5f2f952c5e8c8a33ba010f269856e'
terrain=Image.open(terrain_source).convert('RGB')
assert terrain.size==(1254,1254)
terrain=terrain.resize((2048,2048),Image.Resampling.LANCZOS)
terrain.save(terrain_master,icc_profile=icc,optimize=True)
terrain.resize((1024,1024),Image.Resampling.LANCZOS).save(terrain_web,quality=85,method=6,icc_profile=icc)
terrain_web_large=terrain_web.with_name(terrain_web.name.replace('_1024','_1536'))
terrain.resize((1536,1536),Image.Resampling.LANCZOS).save(terrain_web_large,quality=85,method=6,icc_profile=icc)
# Placement is diagnostic only; no claim of matching physical scale or camera.
rect=json.loads((proof/'geometry.json').read_text())['foundation']['fountain_rect_xywh']
x,y,w,h=[round(v*2048) for v in rect]
composed=terrain.convert('RGBA')
# Separate controllable contact shadow; terrain and original fountain remain immutable.
shadow_spec=json.loads((proof/'geometry.json').read_text())['foundation']['fountain_shadow']
sx,sy,sw,sh=[round(v*2048) for v in shadow_spec['rect_xywh']]
shadow_alpha=Image.new('L',terrain.size)
ImageDraw.Draw(shadow_alpha).ellipse((sx,sy,sx+sw,sy+sh),fill=round(255*shadow_spec['opacity']))
shadow_alpha=shadow_alpha.filter(ImageFilter.GaussianBlur(shadow_spec['blur_normalized']*2048))
shadow=Image.new('RGBA',terrain.size,shadow_spec['color'])
shadow.putalpha(shadow_alpha)
composed.alpha_composite(shadow)
composed.alpha_composite(cut.resize((w,h),Image.Resampling.LANCZOS),(x,y))
composed.convert('RGB').resize((1024,1024),Image.Resampling.LANCZOS).save(proof/'foundation-fountain-proof.jpg',quality=92)
composed.convert('RGB').resize((320,320),Image.Resampling.LANCZOS).save(proof/'foundation-320.png')
(proof/'foundation-qa.json').write_text(json.dumps({'source':str(terrain_source.relative_to(root)),'native_dimensions':[1254,1254],'master_dimensions':[2048,2048],'master_resampled':True,'master_sha256':hashlib.sha256(terrain_master.read_bytes()).hexdigest(),'web_bytes':terrain_web.stat().st_size,'web_1536_bytes':terrain_web_large.stat().st_size,'shadow':shadow_spec,'fountain_rect_xywh':rect,'status':'candidate; visual contact, shadow, occlusion and other routes pending'},indent=2)+'\n')
