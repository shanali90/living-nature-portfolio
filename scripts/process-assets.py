"""Asset pipeline: butterflies, cleaned backdrop, portrait, underground-tall, clouds, hands.
Run: python scripts/process-assets.py   (from repo root)
Outputs metrics to printed log + scripts/assets-report.json
"""
import cv2, numpy as np, json, os
from PIL import Image
from scipy import ndimage

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def P(*a): return os.path.join(ROOT, *a)
os.makedirs(P("public/assets/butterflies"), exist_ok=True)
os.makedirs(P("scripts"), exist_ok=True)
report = {}

def save_img(pil_img, path, quality=82):
    ext = os.path.splitext(path)[1].lower()
    tmp = path + ".tmp"
    if ext == ".avif":
        pil_img.save(tmp, format="AVIF", quality=max(30,quality-8), speed=4)
    elif ext == ".webp":
        pil_img.save(tmp, format="WEBP", quality=quality, method=6)
    else:
        pil_img.save(tmp, quality=quality)
    os.replace(tmp, path)
    return os.path.getsize(path)

def premult_resize(rgba: np.ndarray, new_w: int, new_h: int) -> np.ndarray:
    """Resize RGBA float[0..1] avoiding dark/white halo bleed."""
    a = rgba[...,3:4]
    pm = np.concatenate([rgba[...,:3]*a, a], axis=2)
    small = cv2.resize(pm.astype(np.float32), (new_w,new_h), interpolation=cv2.INTER_AREA if new_w<rgba.shape[1] else cv2.INTER_LANCZOS4)
    out_a = np.clip(small[...,3:4],0,1)
    rgb = np.where(out_a>1e-4, small[...,:3]/np.maximum(out_a,1e-4), 0)
    return np.concatenate([np.clip(rgb,0,1), out_a], axis=2)

def largest_comp(m):
    n,lab,stats,cent = cv2.connectedComponentsWithStats(m,8)
    if n<=1: return m,(0,0,0,0,0)
    idx = 1+int(np.argmax(stats[1:,cv2.CC_STAT_AREA]))
    mm=(lab==idx).astype(np.uint8); x,y,w,h,a=stats[idx]
    return mm,(int(x),int(y),int(w),int(h),int(a))

def fill_small_holes(m,maxhole=300):
    inv=(1-m).astype(np.uint8)
    n,lab,stats,cent=cv2.connectedComponentsWithStats(inv,4)
    out=m.copy()
    for i in range(1,n):
        if stats[i,cv2.CC_STAT_AREA]<=maxhole:
            comp=(lab==i)
            if not (comp[0,:].any() or comp[-1,:].any() or comp[:,0].any() or comp[:,-1].any()):
                out[comp]=1
    return out

def segment(crop_bgr, dist=22, close=15):
    b,g,r=[c.astype(np.int32) for c in cv2.split(crop_bgr)]
    mx=np.maximum(np.maximum(r,g),b); mn=np.minimum(np.minimum(r,g),b)
    orange=((r>110)&((r-b)>45)&((r-g)>15)&(g>b+10)).astype(np.uint8)
    orange_c=cv2.morphologyEx(orange,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(close,close)))
    m0,(ox,oy,ow,oh,oa)=largest_comp(orange_c)
    if oa==0: return m0,(0,0,0,0,0),orange
    allowed=cv2.dilate(m0,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(dist*2+1,dist*2+1)))
    dark=(mx<100)&((mx-mn)<48)&(g<=np.maximum(r,b)+18)
    core=((orange_c>0)|(dark&(allowed>0))).astype(np.uint8)
    core=cv2.morphologyEx(core,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(5,5)))
    m,(bx,by,bw,bh,ba)=largest_comp(core)
    white=((mn>175)&((mx-mn)<55)).astype(np.uint8)
    near=cv2.dilate(m,np.ones((9,9),np.uint8))
    cand=(white&(near>0)&(allowed>0)).astype(np.uint8)
    n,lab,stats,cent=cv2.connectedComponentsWithStats(cand,8)
    for i in range(1,n):
        if stats[i,cv2.CC_STAT_AREA]<=200: m[lab==i]=1
    m=fill_small_holes(m)
    m,(bx,by,bw,bh,ba)=largest_comp(m)
    return m,(bx,by,bw,bh,ba),orange

def best_symmetry(mask):
    h,w=mask.shape
    if w<8 or h<8: return (0.0,0.5)
    best=(0.0,0.5)
    for frac in np.linspace(0.30,0.70,41):
        ax=int(round(frac*w)); L=mask[:,:ax][:,::-1]; R=mask[:,ax:]
        mm=min(L.shape[1],R.shape[1])
        if mm==0: continue
        l=L[:,-mm:]; rr=R[:,:mm]
        iou=np.logical_and(l>0,rr>0).sum()/max(1,np.logical_or(l>0,rr>0).sum())
        if iou>best[0]: best=(float(iou),float(frac))
    return best

def defringe_rgba(rgba_u8):
    """Erode alpha 1px, feather 0.6px, bleed interior colour into edge band."""
    a = rgba_u8[...,3].astype(np.float32)/255.0
    er = cv2.erode((a*255).astype(np.uint8), np.ones((3,3),np.uint8), iterations=1).astype(np.float32)/255.0
    feather = cv2.GaussianBlur(er,(0,0),0.6)
    new_a = np.where(er>=0.999, 1.0, feather)
    new_a = np.clip(new_a*1.12,0,1)
    new_a = np.where(er>=0.999,1.0,new_a)
    rgb = rgba_u8[...,:3].astype(np.float32)
    solid = (a>=0.98).astype(np.float32)
    num = cv2.GaussianBlur(rgb*solid[...,None],(0,0),6)
    den = cv2.GaussianBlur(solid,(0,0),6)
    bleed = num/np.maximum(den[...,None],1e-4)
    band = (new_a>0.003)&(new_a<0.999)
    rgb2 = rgb.copy(); rgb2[band]=bleed[band]
    out=np.dstack([np.clip(rgb2,0,255), np.clip(new_a*255,0,255)]).astype(np.uint8)
    out[new_a<=0.003]=[0,0,0,0]
    return out

# ---------------------------------------------------------------- backdrop source
src_path = P("my-assets/meadow-closeup-4k.jpg")
img_bgr = cv2.imread(src_path)
H,W,_ = img_bgr.shape
print("source", img_bgr.shape)
ref3840 = cv2.imread(P("public/assets/meadow-3840.webp"))
if ref3840 is not None:
    r = cv2.resize(img_bgr,(ref3840.shape[1],ref3840.shape[0]))
    diff = float(np.abs(r.astype(np.int32)-ref3840.astype(np.int32)).mean())
    print("closeup vs meadow-3840 mean abs diff", round(diff,2))
    report["closeup_vs_3840_diff"]=diff

CANDS = [
    ("bf-sky-a",968,547,70,57,True),
    ("bf-sky-b",1715,551,70,57,True),
    ("bf-sky-c",466,727,52,65,True),
    ("bf-sky-d",2351,784,50,69,True),
    ("bf-mid-e",994,791,71,78,True),
    ("bf-large-f",531,928,172,123,False),
    ("bf-large-g",1640,1115,143,97,True),
    ("bf-low-h",2222,1298,72,100,True),
    ("bf-extra-i",1453,904,99,48,True),
    ("bf-extra-j",436,1018,89,97,False),
]
sprites_meta=[]
inpaint_mask=np.zeros((H,W),np.uint8)
for cid,x,y,w,h,is_sprite in CANDS:
    px,py=int(w*0.55)+32,int(h*0.55)+32
    x0,y0=max(0,x-px),max(0,y-py); x1,y1=min(W,x+w+px),min(H,y+h+py)
    crop=img_bgr[y0:y1,x0:x1]
    m34,(bx,by,bw,bh,ba),_=segment(crop,dist=34)
    sub=np.zeros((H,W),np.uint8); sub[y0:y1,x0:x1]=m34
    sub=cv2.dilate(sub,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(29,29)))
    inpaint_mask=np.maximum(inpaint_mask,sub)
    if not is_sprite:
        print(cid,"inpaint-only bbox",(bx+x0,by+y0,bw,bh)); continue
    m22,(bx,by,bw,bh,ba),_=segment(crop,dist=22)
    crop_pil = Image.fromarray(cv2.cvtColor(crop,cv2.COLOR_BGR2RGB)).convert("RGBA")
    arr=np.array(crop_pil).astype(np.float32)/255.0
    alpha=np.zeros(arr.shape[:2],np.float32); alpha[m22>0]=1.0
    arr[...,3]=alpha
    base_iou,base_frac=best_symmetry(m22)
    best_ang,best_iou,best_frac=0.0,base_iou,base_frac
    for ang in list(range(-75,76,5)):
        if ang==0: continue
        rot=cv2.warpAffine(m22,cv2.getRotationMatrix2D((m22.shape[1]/2,m22.shape[0]/2),ang,1.0),(m22.shape[1],m22.shape[0]),flags=cv2.INTER_NEAREST)
        iou,frac=best_symmetry(rot)
        if iou>best_iou: best_iou,best_ang,best_frac=iou,float(ang),frac
    for ang in np.arange(best_ang-5,best_ang+5.1,1.0):
        rot=cv2.warpAffine(m22,cv2.getRotationMatrix2D((m22.shape[1]/2,m22.shape[0]/2),float(ang),1.0),(m22.shape[1],m22.shape[0]),flags=cv2.INTER_NEAREST)
        iou,frac=best_symmetry(rot)
        if iou>best_iou: best_iou,best_ang,best_frac=iou,float(ang),frac
    if best_iou < base_iou+0.04:
        best_ang,best_frac,best_iou=0.0,base_frac,base_iou
    if best_ang!=0.0:
        pil=Image.fromarray((arr*255).astype(np.uint8))
        pil=pil.rotate(best_ang, resample=Image.BICUBIC, expand=True, fillcolor=(0,0,0,0))
        arr=np.array(pil).astype(np.float32)/255.0
    ys,xs=np.where(arr[...,3]>0.02)
    tx0,tx1=max(0,xs.min()-6),min(arr.shape[1],xs.max()+7); ty0,ty1=max(0,ys.min()-6),min(arr.shape[0],ys.max()+7)
    arr=arr[ty0:ty1,tx0:tx1]
    axis_frac=best_frac
    if best_ang!=0.0:
        _,axis_frac=best_symmetry((arr[...,3]>0.02).astype(np.uint8))
    cw=arr.shape[1]
    if cw<220:
        nw=220; nh=max(8,int(round(arr.shape[0]*nw/cw)))
        arr=premult_resize(arr,nw,nh)
    rgba=(np.clip(arr,0,1)*255).astype(np.uint8)
    rgba=defringe_rgba(rgba)
    axis_px=int(round(axis_frac*rgba.shape[1]))
    left=rgba.copy(); left[:,axis_px:,:]=0
    right=rgba.copy(); right[:,:max(0,axis_px-1),:]=0
    full=Image.fromarray(rgba,"RGBA")
    lpath=P(f"public/assets/butterflies/{cid}-left.webp"); rpath=P(f"public/assets/butterflies/{cid}-right.webp"); fpath=P(f"public/assets/butterflies/{cid}.webp")
    Image.fromarray(left,"RGBA").save(lpath,format="WEBP",quality=88,method=6)
    Image.fromarray(right,"RGBA").save(rpath,format="WEBP",quality=88,method=6)
    save_img(full,fpath)
    meta={"id":cid,"sourceBbox":[int(x),int(y),int(w),int(h)],"segBbox":[int(bx+x0),int(by+y0),int(bw),int(bh)],
          "rotateDeg":float(best_ang),"symIoU":round(float(best_iou),3),"axisFrac":round(float(axis_frac),3),
          "spritePx":[int(rgba.shape[1]),int(rgba.shape[0])]}
    sprites_meta.append(meta); print(meta)

b,g,r=[c.astype(np.int32) for c in cv2.split(img_bgr)]
orange=((r>150)&(g>70)&(g<190)&(b<110)&((r-b)>70)&((r-g)>30)).astype(np.uint8)
closed=cv2.morphologyEx(orange,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(25,25)))
n,lab,stats,cent=cv2.connectedComponentsWithStats(closed,8)
extra=0
for i in range(1,n):
    if stats[i,cv2.CC_STAT_AREA]>450:
        comp=(lab==i).astype(np.uint8)
        comp=cv2.dilate(comp,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(33,33)))
        inpaint_mask=np.maximum(inpaint_mask,comp); extra+=1
print("orange comps>450 added to inpaint:",extra,"mask px",int(inpaint_mask.sum()))
cv2.imwrite(P("scripts/inpaint-mask.png"), inpaint_mask*255)

cleaned=cv2.inpaint(img_bgr,inpaint_mask,7,cv2.INPAINT_TELEA)
rng=np.random.default_rng(7)
noise=rng.normal(0,7,cleaned.shape).astype(np.float32)
noise=cv2.GaussianBlur(noise,(0,0),0.7)
soft=cv2.GaussianBlur(inpaint_mask.astype(np.float32)/255.0,(0,0),3)[...,None]
cleaned=np.clip(cleaned.astype(np.float32)+noise*soft,0,255).astype(np.uint8)
cv2.imwrite(P("scripts/meadow-cleaned-2688.jpg"),cleaned,[cv2.IMWRITE_JPEG_QUALITY,92])

b2,g2,r2=[c.astype(np.int32) for c in cv2.split(cleaned)]
o2=((r2>150)&(g2>70)&(g2<190)&(b2<110)&((r2-b2)>70)&((r2-g2)>30)).astype(np.uint8)
c2=cv2.morphologyEx(o2,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(25,25)))
n2,lab2,stats2,cent2=cv2.connectedComponentsWithStats(c2,8)
remain=[(int(stats2[i,4]),int(stats2[i,0]),int(stats2[i,1]),int(stats2[i,2]),int(stats2[i,3])) for i in range(1,n2) if stats2[i,4]>600]
print("REMAINING orange comps>600 after inpaint:",remain)
report["butterflies"]={"sprites":sprites_meta,"inpaintMaskPx":int(inpaint_mask.sum()),"remainingOrangeComps_gt600":remain}

clean_pil=Image.fromarray(cv2.cvtColor(cleaned,cv2.COLOR_BGR2RGB))
for wdt in (768,1280,1920,2560):
    hgt=int(round(wdt*cleaned.shape[0]/cleaned.shape[1]))
    v=clean_pil.resize((wdt,hgt),Image.LANCZOS)
    save_img(v,P(f"public/assets/meadow-{wdt}.avif")); save_img(v,P(f"public/assets/meadow-{wdt}.webp"))
if ref3840 is not None and report.get("closeup_vs_3840_diff",99)<12:
    sx=ref3840.shape[1]/W; sy=ref3840.shape[0]/H
    m3840=cv2.resize(inpaint_mask,(ref3840.shape[1],ref3840.shape[0]),interpolation=cv2.INTER_NEAREST)
    cl3840=cv2.inpaint(ref3840,m3840,9,cv2.INPAINT_TELEA)
    cl3840=np.clip(cl3840.astype(np.float32)+cv2.GaussianBlur(rng.normal(0,7,cl3840.shape).astype(np.float32),(0,0),0.7)*cv2.GaussianBlur(m3840.astype(np.float32)/255.0,(0,0),4)[...,None],0,255).astype(np.uint8)
    pil3840=Image.fromarray(cv2.cvtColor(cl3840,cv2.COLOR_BGR2RGB))
    save_img(pil3840,P("public/assets/meadow-3840.avif")); save_img(pil3840,P("public/assets/meadow-3840.webp"))
    pa=390/844; cw=int(round(ref3840.shape[0]*pa)); cx=int(0.38*ref3840.shape[1])
    px0=max(0,min(ref3840.shape[1]-cw,cx-cw//2))
    crop_p=pil3840.crop((px0,0,px0+cw,ref3840.shape[0]))
    report["portraitCrop3840"]=[px0,cw,int(ref3840.shape[0])]
    for wdt in (780,1170,1560):
        hgt=int(round(wdt/pa))
        v=crop_p.resize((wdt,hgt),Image.LANCZOS)
        save_img(v,P(f"public/assets/meadow-portrait-{wdt}.avif")); save_img(v,P(f"public/assets/meadow-portrait-{wdt}.webp"))
        print("portrait",wdt,hgt)
else:
    print("3840 file not similar enough; portrait skipped")

tall=Image.open(P("my-assets/underground-tall-4k.jpg")).convert("RGB")
print("tall",tall.size)
for wdt in (768,1280,1664):
    hgt=int(round(wdt*tall.size[1]/tall.size[0]))
    v=tall.resize((wdt,hgt),Image.LANCZOS) if wdt!=tall.size[0] else tall
    save_img(v,P(f"public/assets/underground-tall-{wdt}.avif")); save_img(v,P(f"public/assets/underground-tall-{wdt}.webp"))
report["undergroundTall"]={"src":[tall.size[0],tall.size[1]]}

for name in ("cloud-band-high","cloud-band-mid","cloud-band-horizon"):
    im=np.array(Image.open(P(f"public/assets/{name}.webp")).convert("RGBA")).astype(np.float32)/255.0
    nh=int(round(im.shape[0]*2560/im.shape[1]))
    up=premult_resize(im,2560,nh)
    Image.fromarray((np.clip(up,0,1)*255).astype(np.uint8),"RGBA").save(P(f"public/assets/{name}.webp"),format="WEBP",quality=88,method=6)
    print(name,"->2560x",nh)

def process_hand(name, extend_side):
    im=np.array(Image.open(P(f"public/assets/{name}.webp")).convert("RGBA"))
    Hh,Ww=im.shape[:2]
    a=im[...,3].astype(np.float32)/255.0
    ys,xs=np.where(a>0.04)
    print(name,"alpha bbox x",xs.min(),xs.max(),"y",ys.min(),ys.max(), "of",Ww,Hh)
    bottom_cols=np.where((a>0.04).any(axis=0)&(np.where((a>0.04),np.arange(Hh)[:,None],0).max(axis=0)>=Hh-2))[0]
    if len(bottom_cols): print(" cols touching bottom:",int(bottom_cols.min()),int(bottom_cols.max()),"count",len(bottom_cols))
    er=cv2.erode((a*255).astype(np.uint8),np.ones((3,3),np.uint8),iterations=2).astype(np.float32)/255.0
    feather=cv2.GaussianBlur(er,(0,0),0.9)
    new_a=np.where(er>=0.999,1.0,np.clip(feather*1.18,0,1))
    new_a=np.where(er>=0.999,1.0,new_a)
    rgb=im[...,:3].astype(np.float32)
    solid=(a>=0.98).astype(np.float32)
    num=cv2.GaussianBlur(rgb*solid[...,None],(0,0),7); den=cv2.GaussianBlur(solid,(0,0),7)
    bleed=num/np.maximum(den[...,None],1e-4)
    band=(new_a>0.003)&(new_a<0.999)
    rgb2=rgb.copy(); rgb2[band]=bleed[band]
    rgba=np.dstack([rgb2,np.clip(new_a*255,0,255)]).astype(np.uint8)
    rgba[new_a<=0.003]=[0,0,0,0]
    ext=int(Ww*0.45)
    if extend_side=="left":
        sl=rgba[:, :ext][:, ::-1]
        canvas=np.zeros((Hh,ext+Ww,4),np.uint8); canvas[:,ext:]=rgba; canvas[:,:ext]=sl
        blend=24
        for k in range(blend):
            x=ext-blend//2+k; t=k/(blend-1.0)
            msrc=sl[:, x] if 0<=x<ext else sl[:, ext-1]
            osrc=rgba[:, x-ext] if 0<=x-ext<Ww else rgba[:, 0]
            canvas[:,x]=((1-t)*msrc.astype(np.float32)+t*osrc.astype(np.float32)).astype(np.uint8)
    else:
        sl=rgba[:, Ww-ext:][:, ::-1]
        canvas=np.zeros((Hh,Ww+ext,4),np.uint8); canvas[:,:Ww]=rgba; canvas[:,Ww:]=sl
        blend=24
        for k in range(blend):
            x=Ww-blend//2+k; t=k/(blend-1.0)
            osrc=rgba[:, x] if 0<=x<Ww else rgba[:, Ww-1]
            msrc=sl[:, x-Ww] if 0<=x-Ww<ext else sl[:, 0]
            canvas[:,x]=((1-t)*osrc.astype(np.float32)+t*msrc.astype(np.float32)).astype(np.uint8)
    Image.fromarray(canvas,"RGBA").save(P(f"public/assets/{name}.webp"),format="WEBP",quality=88,method=6)
    print(name,"extended ->",canvas.shape[1],"x",canvas.shape[0], "sizeKB",os.path.getsize(P(f"public/assets/{name}.webp"))//1024)
    return canvas.shape[1], Ww, ext

rw,rww,rext=process_hand("hand-robot","left")
hw,hww,hext=process_hand("hand-human","right")
def tip_info(name,tipx_old_frac,tipy_old_frac,Ww,ext,side):
    im=np.array(Image.open(P(f"public/assets/{name}.webp")).convert("RGBA"))
    a=im[...,3]; Hh,Wnew=a.shape
    ys,xs=np.where(a>10)
    new_w=Ww+ext
    tipx_px=(ext+tipx_old_frac*Ww) if side=="left" else (tipx_old_frac*Ww)
    bottom_cols=np.where(a[-1,:]>10)[0]
    bottom=[int(bottom_cols.min()),int(bottom_cols.max()),int(len(bottom_cols))] if len(bottom_cols) else None
    return {"size":[int(new_w),int(Hh)],"bbox":[int(xs.min()),int(ys.min()),int(xs.max()),int(ys.max())],
            "tipFrac":[round(float(tipx_px/new_w),4),round(float(tipy_old_frac),4)],
            "bottomCols":bottom}
report["hands"]={
 "robot": tip_info("hand-robot",0.9844,0.6613,rww,rext,"left"),
 "human": tip_info("hand-human",0.0154,0.1476,hww,hext,"right"),
}
print(report["hands"])
with open(P("scripts/assets-report.json"),"w") as f: json.dump(report,f,indent=1)
print("DONE")
