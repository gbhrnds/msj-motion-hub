# Verifica sobreposição entre itens nas trocas de tela da proposta 02 (mesmas fórmulas de AnimaP02.tsx / Sinc06.tsx).
import json, re, sys
FPS = 24000/1001; q = lambda s: round(s*FPS)
VIAGEM, PASSO, EMPURRA, PRE = 16, 2, 10, 8-3+8+25+10
def bez(x1,y1,x2,y2):
    def f(x):
        lo,hi=0.0,1.0
        for _ in range(40):
            m=(lo+hi)/2; bx=3*(1-m)**2*m*x1+3*(1-m)*m*m*x2+m**3
            lo,hi=(m,hi) if bx<x else (lo,m)
        m=(lo+hi)/2; return 3*(1-m)**2*m*y1+3*(1-m)*m*m*y2+m**3
    return f
E=bez(0.7,0,0.2,1)
tw=lambda t,a,d: 0.0 if t<=a else 1.0 if t>=a+d else E((t-a)/d)
def layout(id):
    d=json.load(open(f"src/retrospectiva/figma-p02/P02-{id}.json")); els=d["elementos"]
    if id=="18":
        dx=(299-84)/2
        for e in els:
            if e["tipo"]=="texto" and e["s"]=="bilhões": e["s"]="bi"; e["caixa"][2]=84
            if e["tipo"]=="texto" and e["s"] in ("R$","2,1","bi"): e["caixa"][0]+=dx
    return els
fundo=lambda e: e["tipo"]=="svg" and e["caixa"][2]>=1900 and e["caixa"][3]>=1000
col=lambda e: e["tipo"]=="svg" and abs(e["caixa"][2]-340)<4
def dentro(a,b):
    x,y,w,h=a["caixa"]; X,Y,W,H=b["caixa"]; cx,cy=x+w/2,y+h/2
    return X<cx<X+W and Y<cy<Y+H
def itens(id):
    els=layout(id); cols=[e for e in els if col(e)]
    its=[]
    for e in els:
        if fundo(e):
            if "#f3f3f3" not in e["markup"].lower(): its.append(("faixa",e["caixa"]))
            continue
        if e["tipo"]=="texto" and any(dentro(e,c) for c in cols): continue  # anda junto com a coluna
        if e["tipo"]=="texto" and (e["caixa"][1]>1080 or e["caixa"][1]<-200): continue
        if e["tipo"]=="texto":
            fs=e["fs"]; its.append(("item",[e["caixa"][0], e["y"]-0.74*fs, e["caixa"][2], 0.96*fs]))  # tinta: maiúscula → descendente
        else:
            its.append(("item",e["caixa"]))
    por=[i for i in its if i[0]=="item"]; por.sort(key=lambda i:(i[1][1],i[1][0]))
    fx=[i for i in its if i[0]=="faixa"]
    return fx+por, por+fx  # entrada, saída
def blocoVS(preto,telas):
    t0=preto[0]-EMPURRA/FPS; t1=preto[1]; tot=sum(d for _,d in telas); vao=t1-t0
    k=vao/tot if vao<tot else 1; sobra=vao-tot if vao>tot else 0; t=t0; out=[]
    for i,(id,d) in enumerate(telas):
        extra=sobra if len(telas)==1 else (sobra/2 if i in (0,len(telas)-1) else 0)
        fim=t1 if i==len(telas)-1 else t+d*k+extra
        out.append((id,t,fim)); t=fim
    return out
BLOCOS=[([75.993,111.069],[("P07",5.4),("P08",5.4),("P09",5.4),("P11",8),("P12",5.4),("P13",5.4)]),
        ([121.121,135.594],[("P17",5.2),("P18",5.2),("19",4)]),
        ([160.369,204.996],[("P21",7),("P22",5),("P23",7),("P24",5),("P25",5),("P26",5),("27",6.6),("28",4)]),
        ([210.919,225.934],[("P30",4),("P31",4),("32",7)]),
        ([257.591,282.657],[("P37",4),("P38",4),("P39",8.5),("P40",8.5)])]
def inter(a,b):
    return a[0]<b[0]+b[2] and b[0]<a[0]+a[2] and a[1]<b[1]+b[3] and b[1]<a[1]+a[3]
problemas=0; trocas=0
for preto,telas in BLOCOS:
    tl=blocoVS(preto,telas)
    for k in range(len(tl)-1):
        (A,_,_),(B,deB,_)=tl[k],tl[k+1]
        if not (A.startswith("P") and B.startswith("P")): continue
        trocas+=1
        entA,saiA=itens(A[1:]); entB,_=itens(B[1:])
        folga=10 if any(c[1]<-40 for tp,c in entB if tp=='item') else 0
        proxA=q(deB); saiEm=proxA-PASSO*len(saiA)-folga
        ys=[]
        for f in range(saiEm-2, proxA+PASSO*len(entB)+VIAGEM+2):
            caixas=[]
            for j,(tp,c) in enumerate(saiA):
                dy=-tw(f,saiEm+j*PASSO,VIAGEM)*1080
                if dy>-1079: caixas.append((A,tp,j,[c[0],c[1]+dy,c[2],c[3]]))
            for kk,(tp,c) in enumerate(entB):
                dy=(1-tw(f,proxA+kk*PASSO,VIAGEM))*1080
                if dy<1079: caixas.append((B,tp,kk,[c[0],c[1]+dy,c[2],c[3]]))
            for x in range(len(caixas)):
                for y in range(x+1,len(caixas)):
                    a,b=caixas[x],caixas[y]
                    if a[1]=="faixa" or b[1]=="faixa":
                        # texto sobre outra faixa: só conta se for da outra tela
                        if a[0]==b[0]: continue
                        fa,ob=(a,b) if a[1]=="faixa" else (b,a)
                        if inter(fa[3],ob[3]): problemas+=1; print("faixa cobre item",A,"→",B,"quadro",f-proxA,fa[0],ob[0],ob[2]); break
                        continue
                    # pares que já se tocam com a tela parada (mesma tela) não são sobreposição de movimento
                    if a[0]==b[0] and inter((saiA if a[0]==A else entB)[a[2]][1],(saiA if a[0]==A else entB)[b[2]][1]): continue
                    if inter(a[3],b[3]):
                        problemas+=1
                        if problemas<15: print("sobreposição",A,"→",B,"quadro",f-proxA,a[0],a[2],[round(v) for v in a[3]],b[0],b[2],[round(v) for v in b[3]])
print(f"{trocas} trocas Pxx→Pxx verificadas; sobreposições: {problemas}")
