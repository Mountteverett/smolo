# The clean cut (build order 1, version 4): helpers for deleting code from the single source file. Not kept after the cut.
import io,re,sys
P='/home/claude/rung-web/src/index.html'
class Src:
    def __init__(self): self.s=io.open(P,encoding='utf-8').read(); self.bad=[]; self.n0=len(self.s.encode('utf-8'))
    def rep(self,old,new,count=1):
        n=self.s.count(old)
        if n!=count: self.bad.append('found %d, wanted %d: %s'%(n,count,old[:110])); return
        self.s=self.s.replace(old,new)
    def _fn_span(self,sig):
        i=self.s.index(sig); j=self.s.index('{',i+len(sig)-1 if sig.endswith('{') else i); d=0
        for k in range(j,len(self.s)):
            c=self.s[k]
            if c=='{': d+=1
            elif c=='}':
                d-=1
                if d==0: return i,k+1
        raise ValueError(sig)
    def del_fn(self,name,comment=True):
        """delete function name(...){...}; with comment=True also a /* ... */ comment that ends on the line just above it"""
        sig='function '+name+'('
        if self.s.count(sig)!=1: self.bad.append('function %s: found %d'%(name,self.s.count(sig))); return
        i,k=self._fn_span(sig)
        if comment:
            pre=self.s[:i].rstrip(' ')
            if pre.endswith('*/\n'):
                c=pre.rfind('/*')
                if c>=0 and '*/' not in pre[c:-3]: i=c
        # swallow the newline after the function
        if self.s[k:k+1]=='\n': k+=1
        self.s=self.s[:i]+self.s[k:]
    def del_stmt(self,start):
        """delete one statement that begins with `start` and runs to its ; at depth 0 (a const, a call)"""
        if self.s.count(start)!=1: self.bad.append('stmt %s: found %d'%(start[:60],self.s.count(start))); return
        i=self.s.index(start); d=0; q=None; k=i
        while k<len(self.s):
            c=self.s[k]
            if q:
                if c=='\\': k+=2; continue
                if c==q: q=None
            elif c in '\'"`': q=c
            elif c in '([{': d+=1
            elif c in ')]}': d-=1
            elif c==';' and d==0: break
            k+=1
        k+=1
        if self.s[k:k+1]=='\n': k+=1
        self.s=self.s[:i]+self.s[k:]
    def del_between(self,a,b,keep_b=True):
        if self.s.count(a)!=1: self.bad.append('between %s: found %d'%(a[:60],self.s.count(a))); return
        i=self.s.index(a); j=self.s.find(b,i+len(a))
        if j<0: self.bad.append('between end %s'%b[:60]); return
        self.s=self.s[:i]+self.s[j if keep_b else j+len(b):]
    def del_css(self,pattern):
        """delete every style rule whose selector list matches the regex (whole rule; a selector list is cut down if only some match)"""
        a=self.s.index('<style'); b=self.s.rindex('</style>'); css=self.s[a:b]; rx=re.compile(pattern); n=0
        def one(m):
            nonlocal n
            sel,body=m.group(1),m.group(2)
            if sel.strip().startswith('@') or '%' in sel.split(',')[0] and sel.strip()[0].isdigit(): return m.group(0)
            lead=re.match(r'\s*(?:/\*.*?\*/\s*)*',sel,flags=re.S).group(0); core=sel[len(lead):]
            parts=[p for p in core.split(',')]
            keep=[p for p in parts if not rx.search(p)]
            if len(keep)==len(parts): return m.group(0)
            n+=1
            if not keep: return lead if lead.strip() else ''
            return lead+','.join(keep)+'{'+body+'}'
        css2=re.sub(r'([^{}]+)\{([^{}]*)\}',one,css)
        self.s=self.s[:a]+css2+self.s[b:]; return n
    def save(self):
        if self.bad:
            print('NOT SAVED:'); [print('  ',x) for x in self.bad]; sys.exit(1)
        io.open(P,'w',encoding='utf-8').write(self.s); n1=len(self.s.encode('utf-8')); print('saved: %d -> %d bytes (%+d)'%(self.n0,n1,n1-self.n0))
