"""Paddlers leave wakes. Egrets and dragonflies follow the shoreline."""
from math import sin, cos
from studio import INK, CREAM, render


def wake(f):
    def foam(d):
        for j in range(4):
            x=7+j*12+round(4*sin(f.t+j*1.5))
            y=42+j%2*2
            d.line([(x,y),(x+9,y)],'#81edf2')
            d.line([(x+2,y),(x+6,y)],'#f2fff4')
    f.overlays.append(foam)


def mallard(f):
    y=33+f.breathe
    h=y-13+f.nod
    a,b,c,d='53324a','9c5543','cdcebf','fffad9'
    f.poly(a,(24,y+6),(8,y-10),(8,y-3),(16,y+5))
    f.oval(29,y,18,8,b)
    f.oval(24,y,13,7,c)
    f.oval(41,y-1,7,7,'873834')
    f.oval(41,h+6,6,8,'0e514e')
    f.line(d,2,(35,h+10),(40,h+12),(46,h+11))
    f.oval(43,h,9,9,'086052')
    f.oval(43,h-2,9,7,'0d9666')
    f.line('62d797',2,(37,h-7),(40,h-9),(47,h-9))
    f.oval(45,h+3,6,3,'08826d')
    f.poly('ffc838',(50,h),(59,h+3),(57,h+5),(49,h+5),(47,h+3))
    f.line('c36f29',1,(51,h+4),(58,h+4))
    f.dot(54,h+2,'956046')
    f.eye(45,h-1)
    u=y+round(2*sin(f.t-.7))
    f.poly('e7ede4',(36,y+1),(30,y-7),(22,y-6),(10,u-5),(18,y+1),(29,y+4))
    f.poly('657286',(33,y),(24,y-4),(13,u-3),(19,y+2),(27,y+3))
    f.line('2d4fbb',3,(16,u-1),(26,y+2))
    f.line('86a9ff',1,(16,u-3),(26,y))
    f.line(d,2,(18,u+1),(25,y+4),(31,y+3))
    wake(f)


def capybara(f):
    a,b,c,d='753c3b','a95432','db8546','ffbf6c'
    y=34+f.breathe
    h=y-7+f.nod
    f.oval(28,y,19,8,b)
    f.oval(25,y-2,16,7,c)
    f.line(d,2,(11,y-5),(17,y-8),(26,y-9))
    f.line(b,1,(15,y-3),(13,y))
    f.line(b,1,(19,y-4),(17,y-1))
    f.oval(39,h,13,11,c)
    f.oval(31,h-8,4,4,b)
    f.oval(31,h-8,2,2,a)
    f.oval(47,h-8,3,4,b)
    f.line(d,2,(35,h-10),(42,h-11),(47,h-9))
    f.oval(48,h+5,10,7,a)
    f.oval(47,h+3,10,6,'994638')
    f.box(52,h-1,5,3,'4e2533')
    f.line(INK,1,(54,h+2),(54,h+5),(51,h+6))
    f.line(INK,1,(54,h+5),(56,h+6))
    f.dot(48,h+3,'f49563')
    f.dot(46,h+5,'f49563')
    f.line('67343d',1,(46,h+4),(40,h+6))
    f.line('67343d',1,(46,h+6),(41,h+9))
    if f.idle or f.i%8<3:
        f.line(INK,2,(36,h-2),(38,h-1),(41,h-2))
    else:
        f.eye(38,h-2,True)
    f.oval(34,h+2,3,1,'ee8561')
    # A tangerine bobs on its head.
    x=40+f.breathe
    f.oval(x,h-15,5,5,'ec5218')
    f.oval(x-1,h-16,4,4,'ff9c23')
    f.box(x-3,h-18,3,1,'fff192')
    f.poly('6eaf40',(x,h-19),(x+2,h-22),(x+6,h-22),(x+4,h-19))
    wake(f)


def otter(f):
    a,b,c,d='643c43','8d513a','bf7144','ffb574'
    y=35+f.breathe
    h=y-7+f.nod
    t=round(24+7*cos(f.t))
    f.poly(b,(24,y),(15,y+2),(9,y),(5,t),(3,t+6),(9,y+4),(18,y+7))
    f.oval(28,y,13,6,b)
    f.oval(29,y-2,12,5,c)
    f.line(d,2,(20,y-5),(26,y-7),(32,y-6))
    f.oval(44,h+2,12,10,b)
    for dx in [-9,9]:
        f.oval(44+dx,h-4,3,4,a)
        f.oval(44+dx,h-4,2,2,'ee9565')
    f.oval(44,h,11,9,c)
    f.line(d,2,(37,h-7),(42,h-9),(47,h-9))
    f.oval(45,h+5,10,6,'ffdda4')
    f.oval(47,h+2,6,4,CREAM)
    f.eye(40,h-1,True)
    f.eye(51,h-1,True)
    f.oval(46,h+1,2,1,INK)
    f.line(a,1,(46,h+2),(46,h+4),(43,h+5))
    f.line(a,1,(46,h+4),(48,h+5),(49,h+4))
    for side in [-1,1]:
        for j in [0,1]:
            f.line('854a41',1,(46+side*5,h+4+j*2),(46+side*14,h+2+j*5))
    f.oval(36,y+1,4,3,a)
    f.oval(37,y,3,2,b)
    f.box(37,y-1,2,1,d)
    wake(f)


def egret(f):
    y=26+f.breathe
    a,b,c,d='8894c6','bac9e5','e4eff6','fffef6'
    wing=round(sin(f.t)*(5 if f.idle else 19))-(6 if f.idle else 0)
    u=24+round(cos(f.t)*3)
    # Long legs trail behind the tail, neck retracts in flight.
    for k in [0,2]:
        f.line('574263',1,(30,y+3),(11,y+6+k),(5,y+6+k+f.breathe))
        f.line('ffc744',1,(7,y+6+k+f.breathe),(4,y+6+k+f.breathe))
    f.poly(a,(29,y),(25,y+wing*.8),(34,y+wing),(43,y+wing*.75),(38,y))
    f.line(b,2,(33,y+wing),(40,y+wing*.78),(40,y+wing*.52))
    f.poly(c,(33,y-4),(14,y),(11,y+4),(27,y+6),(37,y+4))
    f.oval(31,y+2,11,6,b)
    f.oval(34,y,10,6,d)
    h=y-8+f.nod
    f.line(b,6,(39,y+2),(43,y+1),(40,h+4),(46,h))
    f.line(d,4,(38,y+1),(43,y),(40,h+3),(46,h-1))
    f.oval(48,h,6,4,d)
    f.line(c,2,(45,h-3),(37,h-2),(32,h))
    f.poly('ffa321',(52,h-1),(61,h+1),(52,h+1))
    f.eye(49,h-1,True,'ffe580')
    for j in range(5):
        x=u-13+j*2
        v=y+wing*(1-j*.14)
        f.poly(b,(36,y+2),(x+10,v),(x,v),(x+2,v+3),(22,y+5))
        f.line(c,2,(x+1,v),(32,y))
    f.poly(d,(38,y),(u+5,y+wing*.88),(u-9,y+wing),(25,y+4))
    f.line('d1deff',1,(u+3,y+wing*.68),(36,y))


def dragonfly(f):
    y=26+f.breathe
    q=sin(f.t)
    wing=(.56 if f.idle else .92)*q
    for k in [-1,1]:
        for m in [-1,1]:
            x=33+m*11
            u=x+m*12
            v=y+round(k*(12+wing*8))
            f.poly('9bdcff',(33,y),(x,v),(u,v+k*2),(u,v-k*2),(x,v-k*5))
            f.line('e8ffff',2,(33,y),(x,v),(u,v+k*2))
            f.line('5579ac',1,(x,v),(x+5*m,v-k*4))
            f.oval(u,v,2,2,'ffd45c')
    f.line('a72846',4,(38,y),(22,y),(6,y+f.nod))
    f.line('ff7140',2,(38,y-1),(22,y-1),(6,y-1+f.nod))
    for i in range(5):
        f.box(8+i*4,y-1+round(f.nod*(4-i)/4),1,3,'ffbe41')
    f.oval(36,y,7,5,'ec3939')
    f.oval(43,y,5,5,'ff7934')
    f.oval(45,y,4,4,'1b5364')
    f.oval(46,y-1,2,2,'4edede')
    f.dot(46,y-2,CREAM)


if __name__ == '__main__':
    render(mallard,capybara,otter,egret,dragonfly)
