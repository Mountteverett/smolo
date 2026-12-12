# Small helper for exact, counted replacements in the app source.
import sys
P='/home/claude/rung-web/src/index.html'
class Src:
    def __init__(self): self.s=open(P,encoding='utf-8').read()
    def rep(self,old,new,count=1):
        n=self.s.count(old)
        assert n==count, (n,old[:90])
        self.s=self.s.replace(old,new)
    def save(self):
        open(P,'w',encoding='utf-8').write(self.s); print('saved',len(self.s))
