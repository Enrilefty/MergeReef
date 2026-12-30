"""A canopy of wings, a red-eyed tree frog and a spotted jaguar."""
from math import sin, cos
from studio import INK, CREAM, render


def toucan(f):
    a,b,c='252341','383462','464e83'
    y=28+f.breathe
    wing=round(sin(f.t)*(5 if f.idle else 17))-(6 if f.idle else 0)
    u=24+round(5*cos(f.t))
    f.poly(a,(22,y),(26,y+wing*.5),(30,y+wing),(37,y+wing),(35,y+2))
    f.poly(b,(20,y),(6,y+2),(3,y+12+f.nod),(21,y+8))
    f.line('df394b',3,(14,y+8),(23,y+8))
    f.oval(25,y+2,13,10,a)
    f.oval(33,y-4,10,10,a)
    f.oval(34,y,9,8,CREAM)
    f.oval(30,y+5,7,4,'ffd134')
    f.oval(33,y-6,5,5,'20cfe5')
    f.eye(33,y-6)
    f.poly('f5712d',(39,y-12),(49,y-12),(57,y-9),(60,y-5),
           (59,y+2),(56,y+4),(53,y),(42,y+1),(39,y-2))
    f.poly('ffbd19',(40,y-12),(50,y-12),(58,y-8),(57,y-4),(41,y-4))
    f.line('fff28c',2,(42,y-11),(50,y-11),(55,y-9))
    f.poly(a,(55,y-8),(59,y-7),(60,y-3),(58,y+3),(54,y+1),(53,y-4))
    f.line('c43932',1,(41,y-3),(54,y-3))
    f.poly(c,(31,y),(u+1,y+wing*.95),(u-14,y+wing),(u-12,y+wing*.5),(19,y+5))
    for i in range(4):
        v=y+wing*(1-i*.2)
        f.poly(b,(31,y+2),(u+4,v),(u-14+i*2,v),(u-9+i,v+3),(20,y+6))
        f.line(a,1,(u-12+i*2,v+2),(23+i,v*.5+y*.5))
    f.line('667aaf',2,(u+1,y+wing*.81),(29,y-2))


def macaw(f):
    a,b,c,d='82314d','c02b47','fb4542','ff7953'
    y=26+f.breathe
    up=round(sin(f.t)*(4 if f.idle else 19))-(5 if f.idle else 0)
    u=24+round(6*cos(f.t))
    f.poly(a,(29,y+4),(26,y+up*.72),(30,y+up),(39,y+up),(42,y))
    f.line('1a89c4',3,(26,y+up*.72),(30,y+up),(39,y+up))
    f.line('ffbd2e',3,(31,y+up*.52),(40,y+up*.6))
    f.poly('173b8a',(34,y+5),(4,y+15+f.nod),(18,y+8),(31,y))
    f.poly(c,(33,y+6),(5,y+18+f.nod),(23,y+8),(32,y+1))
    f.oval(35,y+3,12,9,b)
    f.oval(40,y,10,9,c)
    f.oval(46,y-5,9,10,c)
    f.line(d,2,(40,y-12),(45,y-15),(50,y-14))
    f.oval(48,y-4,7,6,CREAM)
    f.line('f2755d',1,(42,y-3),(45,y-2))
    f.line('f2755d',1,(43,y),(46,y+1))
    f.eye(48,y-5)
    f.poly(INK,(53,y-6),(58,y-5),(60,y),(55,y+5),(52,y+3))
    f.poly('f7d799',(54,y-8),(59,y-5),(60,y),(58,y+2),(57,y-1),(52,y-2))
    f.poly(c,(39,y),(u+6,y+up*.68),(u-7,y+up),(u-14,y+up),
           (u-7,y+up*.53),(24,y+5))
    for i in range(5):
        v=y+up*(1-i*.16)
        x=u-13+i*2
        f.poly('1a559b',(x,v),(x+8,v),(32,y+3),(23,y+4),(x+3,v+3))
        f.line('10adcf',2,(x+2,v),(25+i,y+up*.39))
    f.poly('ffce33',(37,y),(u+4,y+up*.65),(u-4,y+up*.77),(25,y+4),(32,y+5))
    f.poly(c,(39,y),(u+7,y+up*.57),(u+1,y+up*.65),(28,y+3),(35,y+5))
    f.line(d,2,(u+7,y+up*.52),(37,y))


def morpho(f):
    y=26+round(2*sin(f.t))
    # Near and far wings have different foreshortening as they fold.
    for k in [-1,1]:
        opening=.24+.76*(.5+sin(f.t+k*.32)*.5)
        dx=round(k*(7+opening*8))
        h=round((11 if f.idle else 19)*opening)+3
        x=30+dx
        f.oval(x,y+4,10,max(3,h*.58),'203461')
        f.oval(x,y+4,8,max(2,h*.48),'1d77d7')
        f.oval(x,y+4,5,max(1,h*.37),'4addfa')
        f.poly('242b5e',(30,y+4),(x-k*7,y-h+2),(x+k*10,y-h),
               (x+k*12,y-h+4),(x+k*6,y-1))
        f.poly('2686df',(30,y+2),(x-k*6,y-h+5),(x+k*8,y-h+2),(x+k*5,y-3))
        f.poly('48edff',(30,y),(x-k*5,y-h+6),(x+k*4,y-h+4),(x+1,y-3))
        for j in range(3):
            f.line('334797',1,(30,y+3),(x+(j-1)*6,y-h+3))
            f.box(x+k*(9-j*2),y-h+2+j*3,2,1,CREAM)
        f.oval(x+k*5,y+6,2,2,'30255e')
        f.dot(x+k*5,y+5,'cfc3ff')
    f.oval(32,y+2,3,8,INK)
    f.line('61316c',2,(32,y-2),(32,y+6))
    f.oval(34,y-5,3,3,INK)
    f.line(INK,1,(34,y-6),(42,y-13),(45,y-13))
    f.line(INK,1,(34,y-6),(34,y-16),(37,y-17))
    f.dot(35,y-6,CREAM)


def treefrog(f):
    q=f.hop
    y=40+f.breathe-round(q*16)
    h=y-6+f.nod
    a,b,c,d='1a7870','4fbd4a','a2df3d','e0fa64'
    # The hind legs unfold backwards during launch and tuck for landing.
    for k in [-1,1]:
        u=24+k*5-round(q*12)
        v=51-round(q*9)
        f.line(a,5,(28,y+2),(u+3,y+7),(u,v-2))
        for j in [-1,0,1]:
            f.line('ff8b23',2,(u,v-2),(u+j*4,v))
            f.oval(u+j*4,v,1,1,'ffb32b')
    f.oval(30,y,13,9,b)
    f.oval(34,y+3,10,6,'ffe97e')
    f.oval(23,y+2,7,6,c)
    f.line('288948',2,(18,y+3),(23,y-1),(28,y))
    x=38+round(4*q)
    f.oval(x,h,11,7,c)
    f.oval(x+2,h+3,9,4,CREAM)
    f.oval(x-5,h-5,6,7,b)
    f.oval(x-5,h-5,5,5,'fd4927')
    f.eye(x-5,h-5)
    f.oval(x+5,h-5,5,6,c)
    f.oval(x+5,h-5,4,5,'fd4927')
    f.eye(x+5,h-5)
    f.line(a,1,(x-2,h+1),(x+1,h+3),(x+6,h+3),(x+10,h+1))
    f.dot(x+2,h,a)
    f.dot(x+5,h,a)
    u,v=40+round(q*12),51-round(q*19)
    f.line(c,4,(34,y+1),(36,y+7),(u,v-1))
    f.line(d,1,(35,y+2),(37,y+7),(u,v-1))
    for j in [-1,0,1]:
        f.line('ff9621',2,(u,v-2),(u+j*4,v))
        f.oval(u+j*4,v,1,1,'ffad33')


def jaguar(f):
    a,b,c,d='b65928','e28c31','ffb536','ffe386'
    y=35+f.bob
    h=y-4+f.nod
    f.legs(True,(22,41),y+4,5,5,(a,b,d))
    t=round(18+8*sin(f.t))
    mid=round((t+y)*.5)
    f.line(c,4,(22,y+2),(15,y+4),(10,y+2),(7,mid),(10,t))
    f.line(INK,4,(9,t+2),(11,t-2))
    f.line('57313c',4,(7,mid),(7,mid+2))
    f.oval(30,y+1,15,8,b)
    f.oval(30,y-1,14,7,c)
    f.oval(32,y+5,11,4,CREAM)
    f.legs(False,(22,39),y+5,5,5,(a,c,d),CREAM,True)
    for x,v in [(19,-1),(24,-5),(26,1),(33,-3),(36,3),(23,7),(40,7)]:
        f.oval(x,y+v,2,2,'53303a')
        f.dot(x,y+v,'ed8431')
    f.oval(41,h-7,4,5,INK)
    f.oval(41,h-7,2,3,'f78978')
    f.oval(52,h-7,3,4,INK)
    f.oval(47,h,10,9,c)
    f.oval(51,h+4,8,5,CREAM)
    f.oval(41,h+2,2,2,'543137')
    f.oval(44,h-4,1,2,'543137')
    f.box(47,h-8,2,3,'543137')
    f.box(52,h-7,2,3,'543137')
    f.eye(50,h-1)
    f.poly('482136',(54,h+1),(59,h+1),(56,h+4))
    f.line(a,1,(56,h+4),(54,h+5),(51,h+5))
    f.dot(49,h+3,a)
    f.dot(48,h+5,a)


if __name__ == '__main__':
    render(jaguar,treefrog,toucan,macaw,morpho)
