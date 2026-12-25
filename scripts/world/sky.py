import numpy as np,cv2,sys
def go(n,out,ex,sat,q,gain=1.0):
    a=np.load(f'./s_{n}.npy').astype(np.float32);a=np.nan_to_num(a,posinf=60000);h,w=a.shape[:2]
    a=a[:int(h*(90+7)/180)]
    a=np.minimum(a,60)
    t=a*ex;l=t@np.array([.2126,.7152,.0722],np.float32);t=l[...,None]+(t-l[...,None])*sat;t=np.maximum(t,0)
    # soft shoulder that keeps hue: tone the luminance, then ease to white
    L=np.maximum(l,1e-5);Lt=L*(1+L/9.)/(1+L);c=t*(Lt/L)[...,None];over=np.clip((c.max(2)-.8)/.6,0,1)[...,None];c=c*(1-over)+np.clip(Lt[...,None],0,1)*over
    s=np.clip(c,0,1)**(1/2.2)
    big=cv2.resize(np.concatenate([s[:,-24:],s,s[:,:24]],1),None,fx=2,fy=2,interpolation=cv2.INTER_LANCZOS4)
    big=big+(big-cv2.GaussianBlur(big,(0,0),2.2))*.55
    big=big[:,48:-48]
    im=(np.clip(big,0,1)*255+np.random.rand(*big.shape)*.7).astype(np.uint8)[...,::-1]
    cv2.imwrite(out,im,[cv2.IMWRITE_WEBP_QUALITY,q]);print(out,im.shape)
    y=int(im.shape[0]*88/97);row=im[y-20:y,:,::-1].mean(0);
    for f in range(0,8):print(f,row[int(f*im.shape[1]/8):int((f+1)*im.shape[1]/8)].mean(0).round())
go('wasteland_clouds_puresky','./sky-late.webp',.72,1.12,92)
go('aristea_wreck_puresky','./sky-grey.webp',.62,.5,90)
