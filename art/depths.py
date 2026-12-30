"""Depth cues, architecture and distinct foreground silhouettes for each sea."""
from math import sin, cos, pi
from random import Random
from PIL import Image, ImageDraw


def inks(s):
    return ['#'+c for c in s.split()]


def shadow(theme):
    return inks({
        'lagoon':'050f31 092045 0b3557 125376 187b83',
        'twilight':'190f35 2a1841 401c52 673565 9a4873',
        'arctic':'0c214e 123769 185491 267ca9 5dc8de',
        'abyss':'080628 0d0d39 171556 282677 524ca6',
        'lotus':'06203a 073444 0a4f4c 196657 61944a',
        'ruins':'130f36 201547 321f68 48317c 864681'
    }[theme])


def oval(d,x,y,w,h,c):
    d.ellipse((round(x-w),round(y-h),round(x+w),round(y+h)),c)


def glow(s,x,y,h,ink):
    light=Image.new('RGBA',(h*2+1,h*2+1))
    d=ImageDraw.Draw(light)
    for j in range(h,0,-2):
        oval(d,h,h,j,j,(*ink,int(125*(1-j/h)**1.3)))
    s.img.alpha_composite(light,(int(x-h),int(y-h)))


def horizon(s):
    w,h,d=s.w,s.h,s.d
    r=Random(381)
    # Caustics tracing overlapping arcs on the underside of the waves.
    for row in range(3):
        x=-20
        while x<w:
            k=r.randint(14,40)
            y=r.randint(8,14)+row*5
            u=r.randint(3,8)
            for j in range(k):
                a=round(y+u*sin(j/k*pi))
                if x+j>=w or x+j<0 or r.random()<.12:
                    continue
                pixel=s.img.getpixel((x+j,a))
                t=(.28-row*.069)*(.5+abs(j/k-.5))
                tint=tuple(round(p+(v-p)*t) for p,v in zip(pixel,s.sea[0]))
                d.point((x+j,a),tint)
            x+=k
    if s.theme=='arctic':
        for x,k in [(w*.19,57),(w*.73,41),(w*.82,78)]:
            points=[(x-k,0),(x-k*.43,k*.13),(x-k*.25,k*.62),(x,k),
                    (x+k*.39,k*.62),(x+k*.56,k*.12),(x+k,0)]
            d.polygon(points,'#48b7cf')
            d.polygon([points[1],points[2],points[3],(x-3,k*.36)],'#77d9e0')
            d.polygon([points[3],points[4],points[5],(x+12,k*.36)],'#3086b6')
            d.line([points[1],points[2],points[3]],'#92eeed',2)
            for _ in range(9):
                j=r.randint(1,round(k*.42))
                d.line((x+j,4,x+j*.48,k*.49-j*.55),'#72cde2')
    elif s.theme=='abyss':
        for x in range(0,w,6):
            v=round(7+sin(x/22)*3+abs(x/w-.52)**3*426+r.randrange(8))
            d.polygon([(x-12,0),(x+14,0),(x+4,v),(x,v+r.randrange(13)),(x-4,v*.71)],'#1b2460')
            d.polygon([(x-5,0),(x+2,v*.86),(x,v+4),(x-6,v*.61)],'#151752')
            d.line((x+4,v,x,v+3),'#4653aa')
        # Vents rise behind the crystal cavern.
        for x in [w*.29,w*.32,w*.69,w*.82]:
            k=r.randint(42,81)
            d.polygon([(x-24,h*.78),(x-4,h*.78-k),(x+2,h*.78-k),
                       (x+21,h*.78)],'#141a55')
            for _ in range(28):
                v=r.randint(0,35)
                u=x+r.randint(-4,4)+sin(v/9)*2
                d.point((u,h*.78-k-v),'#4256a0')
    elif s.theme=='ruins':
        for j in range(3):
            x=w*(.66+j*.067)
            y=h*(.70+j*.035)
            k=20+j*9
            d.line((x-k*.41,y,x-k*.41,y-k,x+k*.41,y-k,x+k*.41,y),'#343377',4)
            d.line((x-k*.57,y-k*.8,x+k*.57,y-k*.8),'#303576',2)
            d.line((x-k*.71,y-k,x+k*.71,y-k),'#702f87',2)
    elif s.theme in ['twilight','lagoon']:
        # Distant sponge-topped shelves, silhouetted against backlit open water.
        for x in [0,.055,.12,.20,.29,.69,.82,.94,1.0]:
            u=round(w*x)
            v=int(h*(.69-.26*abs(x-.5)*2))+r.randrange(23)
            col=s.sea[4]
            for _ in range(7):
                a=r.randrange(-18,18)
                k=r.randint(7,31)
                d.line((u+a,v+2,u+a//2,v-k),col,3)
                oval(d,u+a//2,v-k,r.randint(5,14),2,col)
            d.polygon([(u-15,v),(u+13,v),(u+25,h*.77),(u-23,h*.77)],col)
    elif s.theme=='lotus':
        for x in range(0,w,27):
            if .3<x/w<.67:
                continue
            length=r.randint(38,100)
            dx=r.choice([-1,1])*r.randint(0,19)
            d.line((x,0,x+dx,length,x,h*.71),'#217968',2)
            oval(d,x+dx,length,9,3,'#2b8971')
            oval(d,x,10,27,6,'#60a355')


def ship(s):
    d,w,h=s.d,s.w,s.h
    x,y=int(w*.71),int(h*.70)
    a,b,c,g=inks('391d4e 602651 994061 f4a066')
    # A ragged lateen sail, two booms, deck planking and a row of portholes.
    d.polygon([(x+10,y-45),(x+30,y-41),(x+31,y-35),(x+38,y-16),
               (x+29,y-22),(x+30,y-17),(x+18,y-19),(x+12,y-23),(x+5,y-21)],'#b55272')
    d.polygon([(x+12,y-43),(x+26,y-41),(x+30,y-23),(x+22,y-25),(x+12,y-32)],'#e4787d')
    d.polygon([(x+6,y-46),(x-12,y-48),(x-23,y-24),(x-15,y-29),
               (x-12,y-24),(x-6,y-28),(x+1,y-22)],'#bc6076')
    d.line((x-11,y-48,x-14,y-39,x-20,y-27),'#f8927e')
    d.line((x+10,y-45,x+30,y-41,x+38,y-16),'#f69580')
    d.line((x-16,y-49,x+32,y-42),a,3)
    d.line((x-24,y-24,x+37,y-16),b,2)
    d.line((x+4,y-23,x-12,y-4),a)
    d.line((x-42,y-15,x-12,y-11,x-12,y-2,x-42,y-6,x-42,y-15),b,2)
    for j in range(8):
        u=x-41+4*j
        d.line((u,y-14+j//2,u,y-6+j//2),a)
    d.line((x-43,y-16,x-12,y-12),g)
    for j in range(3):
        v=y+9+j*4
        d.line((x-37+j,v,x+32,v+1,x+47-j,v-5),b)
    for k in range(6):
        u,v=x-21+10*k,y+5+k
        oval(d,u,v,3,3,a)
        oval(d,u,v,2,2,g)
        d.point((u-1,v-1),'#fff5bd')
    # A second mast, split and encrusted with seaweed.
    d.line((x-31,y-15,x-39,y-36),a,3)
    d.line((x-47,y-30,x-24,y-33),b,3)
    d.line((x-52,y-8,x-39,y-36),b)
    for i in range(4):
        d.line((x-43+i*3,y-30,x-42+i*3,y-23+i),'#514465')
    d.line((x+39,y+2,x+56,y-11),a,3)


def landmark(s):
    d,w,h=s.d,s.w,s.h
    r=Random(823)
    if s.theme=='twilight':
        ship(s)
    elif s.theme=='lagoon':
        x,y=round(w*.75),round(h*.72)
        for i in range(23):
            u=x+r.randrange(-23,25)
            v=y-47+round((u-x)**2/56)
            s.grass(u,v,r.randint(6,16),inks('164f6c 166577 1c8d8b 45bea5'),3)
        for dx,k in [(-21,8),(16,7)]:
            s.coral(x+dx,y-38,k,inks('1a416a 286b87 4ea1a3 98d5a5'))
        for u in [x-32,x+29]:
            s.rocks(u,y+20,24,36,inks('102c61 0d406e 124975 195388 1e6797 2993ae'))
        for j in range(4):
            u=x-19+j*11
            for k in range(r.randrange(7,19)):
                v=y-32+k
                d.point((u+round(sin(k/3)),v),'#0e5771')
                if k%4==0:d.line((u,v,u+2,v-2),'#24a493')
    elif s.theme=='abyss':
        for i in range(10):
            u=r.randrange(25,w-20)
            v=r.randrange(25,h-40)
            glow(s,u,v,11,(40,167,239))
            d.point((u,v),'#9ffff8')
    elif s.theme=='lotus':
        for u in [int(.09*w),int(.2*w),int(.88*w)]:
            for j in range(8):
                x=u+r.randint(-18,18)
                l=r.randint(12,44)
                d.line([(x+sin(i/7)*2,12+i) for i in range(l)],'#45754d')
                for k in range(4,l,6):
                    d.line((x,12+k,x+3,8+k),'#76a74b')
        s.lily(int(w*.40),8)
    elif s.theme=='arctic':
        for x in [8,w-2]:
            s.crystals(x,h-43,84)
    elif s.theme=='ruins':
        u,v=int(w*.24),int(h*.77)
        for j in range(7):
            k=21+j*5
            d.line((u-k,v-7+j*3,u+k,v-7+j*3),'#453079',3)
            d.line((u-k,v-8+j*3,u+k,v-8+j*3),'#b4589a')
        for x in [u-35,u+35]:
            glow(s,x,v-46,16,(255,175,135))
            oval(d,x,v-46,4,6,'#f96c83')
            d.rectangle((x-2,v-50,x+2,v-42),'#ffe2a6')
            d.line((x-3,v-52,x+3,v-52),'#422058',2)
            d.line((x-3,v-40,x+3,v-40),'#422058',2)
            d.line((x,v-39,x,v-33),'#ffa19d')
        for x in [u-25,u+25]:
            d.line((x+3,v-55,x+3,v-17),'#e2568d')
        d.line((u-24,v-53,u,v-46,u+24,v-53),'#ffa587')
        for j in range(-2,3):
            x=u+j*8
            y=v-47-abs(j)*2
            d.line((x,y,x-2,y+3,x+1,y+4,x-1,y+7),'#ffdfcc',2)


def sand(s):
    d,w,h=s.d,s.w,s.h
    r=Random(691)
    # Broken reflected caustics along a path on the floor.
    for i in range(16):
        x=r.randrange(w//4,w*3//4)
        y=r.randrange(h-35,h-6)
        for k in range(r.randint(8,41)):
            if r.random()<.72:
                d.point((x+k,y+sin(k*.34)*1.2),(*s.sea[1],r.randrange(45,97)))


def fan(s,x,y,k,sign,palette):
    d=s.d
    a,b,c,e=inks(palette)
    # Silhouette first, then radiating ribs and beaded tips.
    pts=[]
    for i in range(17):
        q=(i-8)*.126
        l=k*(1-.095*sin(i*1.7))
        u=x+round(sign*(.18+sin(q))*l)
        v=y-round(cos(q)*l)
        pts.append((u,v))
    d.polygon([(x,y)]+pts,a)
    for i,(u,v) in enumerate(pts):
        mid=(round(x+(u-x)*.51),round(y+(v-y)*.62))
        d.line([(x,y),mid,(u,v)],b if i%2 else c,1+i%2)
        if i%3==0:d.line([(mid[0],mid[1]),(u-2,v+6)],a)
        d.line((u,v,u,v+2),e)
    d.line((x,y+6,x,y-6),b,3)


def oyster(d,x,y):
    for j in range(-3,4):
        u=x+j*4
        v=y-12+abs(j)*2
        d.line((x,y,u,v),'#572463',6)
        d.line((x,y,u,v),'#af5695',4)
        d.line((x,y,u,v),'#ff9eba',2)
        d.line((u-1,v-1,u+1,v-1),'#ffe6bf')
    oval(d,x,y,11,4,'#78277a')
    d.arc((x-11,y-4,x+11,y+4),0,180,'#f78bb3',2)
    oval(d,x,y-4,5,5,'#c385e3')
    oval(d,x,y-5,4,4,'#ffe5f3')
    oval(d,x-1,y-6,2,2,'#ffffff')


def mushrooms(s,x,y,k):
    d=s.d
    for dx,q in [(-9,.66),(9,.73),(0,1)]:
        u=x+dx
        v=y-int(k*q)
        glow(s,u,v,12,(47,224,252))
        d.line((u-3,y,u,v),'#374ec0',3)
        d.line((u-2,y,u+1,v),'#64e4f9')
        oval(d,u,v,7,5,'#4a44bf')
        oval(d,u,v+1,8,3,'#65bcf7')
        oval(d,u,v+3,7,1,'#a4ffff')
        for j in range(3):d.point((u+j*3-4,v-2+j%2),'#fffbe5')


def reef(s):
    d,w,h=s.d,s.w,s.h
    if s.theme=='lagoon':
        for sign in [1,-1]:
            x=34 if sign>0 else w-33
            fan(s,x,h-53,27,sign,'782450 c63355 ff6e50 ffda75')
            fan(s,x-17*sign,h-32,18,sign,'7a2c6b c251a1 ff8fc0 ffe2b7')
        oyster(d,round(w*.24),h-16)
    elif s.theme=='twilight':
        fan(s,36,h-39,33,1,'9e335f e35449 ff9446 fff489')
        fan(s,w-36,h-33,24,-1,'603264 d04862 fe7170 ffdb6c')
        # Old iron anchor caught on the left reef.
        x,y=int(w*.20),h-30
        d.ellipse((x-4,y-30,x+5,y-21),'#2c1640','#d47768',2)
        d.line((x-10,y-23,x+12,y-17),'#35204f',5)
        d.line((x-10,y-25,x+12,y-19),'#e88e68',2)
        d.line((x,y-23,x-6,y+1),'#3e2354',6)
        d.line((x,y-22,x-6,y-1),'#c5756d',2)
        d.arc((x-18,y-19,x+11,y+4),13,180,'#2e1c49',5)
        d.arc((x-18,y-19,x+11,y+4),13,180,'#ac5769',2)
        for u in [x-17,x+10]:
            d.polygon([(u-4,y-7),(u+4,y-7),(u,y-13)],'#ef9d69')
    elif s.theme=='abyss':
        for x,k in [(w*.22,19),(w*.14,34),(w*.87,24)]:
            mushrooms(s,round(x),h-19,k)
    elif s.theme=='arctic':
        for sign in [1,-1]:
            edge=0 if sign>0 else w-1
            for j,v in [(0,63),(19,37),(53,26),(78,14)]:
                if s.narrow and j>=53 and sign<0:
                    continue
                x=edge+sign*j
                s.rocks(x,h+1,v+17,v,s.rock)
                d.line((x-v//4,h-v+1,x+v//4,h-v+1),'#faffff',2)
                d.line((x-4,h-v+5,x+7,h-v+12,x,h-v+20),'#55a3d6',2)
        s.crystals(int(.23*w),h-14,28)
    elif s.theme=='lotus':
        for x,v in [(int(.095*w),58),(int(.198*w),27),(int(.927*w),64)]:
            d.line((x+8,h-8,x,h-v),'#66af4e',2)
            s.lily(x,h-v)
            for dx in [-12,6]:
                oval(d,x+dx,h-v+8,10,3,'#478b37')
                d.line((x+dx-4,h-v+5,x+dx+6,h-v+5),'#e3ef76')
    elif s.theme=='ruins':
        for x in [int(w*.138),int(w*.865)]:
            y=h-25
            d.rectangle((x-3,y-29,x+3,y),'#2b255f')
            d.rectangle((x-5,y-30,x+5,y-20),'#f66983')
            d.rectangle((x-3,y-29,x+3,y-21),'#ffe6b5')
            d.polygon([(x-11,y-31),(x+11,y-31),(x,y-39)],'#33205f')
            d.line((x-10,y-32,x,y-40,x+10,y-32),'#ff989d',2)
            d.line((x,y-38,x,y-43),'#372265',3)
            glow(s,x,y-24,15,(255,169,116))
            d.line((x-6,y-19,x+6,y-19),'#5b4886',3)


def frame(s):
    d,w,h=s.d,s.w,s.h
    r=Random(197)
    for sign in [1,-1]:
        edge=0 if sign>0 else w-1
        if s.theme=='abyss':
            for j in range(6):
                x=edge+sign*(j*6+3)
                k=53-j*8+r.randrange(12)
                d.polygon([(x-6,0),(x+9,0),(x-1,k)],'#0b0b32')
                d.line((x+sign*4,0,x-1,k),'#2c3183')
                d.line((x,k-7,x-1,k),'#52cced')
            mushrooms(s,edge+sign*18,h-3,24)
        if s.theme=='arctic':
            for j in range(4):
                x=edge+sign*(j*9+3)
                v=99-21*j
                d.polygon([(x-17,h),(x+20,h),(x+2,h-v),(x-6,h-v+20)],'#133678')
                d.polygon([(x+2,h-v),(x+6,h-v*.53),(x-4,h-v*.22),(x-5,h-v+20)],'#1d508e')
                d.polygon([(x+2,h-v),(x+6,h-v*.53),(x+15,h-2),(x+14,h-v*.31)],'#3277a7')
                d.line((x+2,h-v,x+6,h-v*.53),'#46abc9',2)
                d.line((x+2,h-v,x-5,h-v+21),'#74e7ef')
        if s.theme=='ruins':
            for x,y,l in [(3,29,57),(24,13,56),(6,23,27)]:
                u=edge+sign*x
                d.line((edge,2,u,y,u+sign*l,y-13),'#2a1746',4)
                for _ in range(25):
                    q=r.randint(4,l)
                    a=u+sign*q
                    b=y-q*13/l+r.randint(-7,3)
                    d.line((a,y-q*13/l,a,b),'#412557',2)
                    oval(d,a,b,r.randint(1,5),r.randint(1,4),r.choice(inks('913d88 e65890 ff9fb1')))
                    d.line((a-2,b-2,a,b-2),'#ffd0c8')
        if s.theme=='lotus':
            for i in range(3):
                x=edge+sign*(4+16*i)
                y=h-8+i*3
                oval(d,x,y,18,5,'#0b5047')
                d.arc((x-18,y-5,x+18,y+5),172,338,'#66b54b',2)
                d.line((x-4,y,x+8,y-2),'#2d7b45')
        if s.theme in ['lagoon','twilight']:
            fan(s,edge+sign*18,h-9,23,sign,'432161 742878 d43e81 f88590')
