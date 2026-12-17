# Persona check (dev tool, needs Python Playwright + Chromium): answers the whole assessment the way
# a realistic person would (not tailored to any career) and checks that sensible careers show up.
# usage: python3 tools/personas.py [index.html] [--verbose]
import os, sys, json
os.environ.setdefault("PLAYWRIGHT_BROWSERS_PATH", "/opt/pw-browsers")
from playwright.sync_api import sync_playwright
# The app fetches research/*.json, which a file:// page can't do, so serve the folder over HTTP
# the way the real site does.
import http.server, socketserver, threading, functools
def serve(root):
    quiet = type("Q", (http.server.SimpleHTTPRequestHandler,), {"log_message": lambda *a: None})
    handler = functools.partial(quiet, directory=root)
    httpd = socketserver.TCPServer(("127.0.0.1", 0), handler)
    httpd.daemon_threads = True
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd, "http://127.0.0.1:%d/" % httpd.server_address[1]


# enjoy/ability: 1-5 per RIASEC letter. b5: 1-5 per trait (agree with positively keyed items).
# sl: slider values; a slider left out of `sl` is left unanswered, the way a real person skips one.
# tf/ab: answers. sj/pa: option index. sub: subject picks.
# expect: any of these words has to show up in the TOP 3, not just the top 10 — a list of near-misses isn't useful to a real person.
# stage: career stage (default "early"); "changer" means the years so far are in another field.
P = [
 dict(name="Caregiver nurse type", field="healthcare", edu="1", years="2", enjoy=dict(R=3,I=3,A=2,S=5,E=2,C=3), ab=dict(R=3,I=3,A=2,S=4,E=2,C=3),
      b5=dict(E=4,A=5,C=4,N=3,O=3), sl=dict(s_travel=0,s_coding=0,s_comm=0,s_hours=48,s_onsite=95,s_people=85,s_school=3,s_minpay=50,s_target=90),
      tf=dict(tf16="t",tf3="t",tf17="t",tf15="f",tf2="t",tf9="t"), ab_=dict(ab1="a",ab3="b"), sub=["health","mind"],
      expect=["nurse","therap","medical","physician","health"]),
 dict(name="Introvert software developer", field="tech", edu="2", years="2", enjoy=dict(R=3,I=5,A=3,S=1,E=2,C=4), ab=dict(R=3,I=5,A=3,S=2,E=2,C=4),
      b5=dict(E=2,A=3,C=4,N=3,O=5), sl=dict(s_travel=0,s_coding=95,s_comm=0,s_hours=42,s_onsite=10,s_people=15,s_school=2,s_minpay=70,s_target=150),
      tf=dict(tf2="t",tf5="f",tf7="f",tf15="t",tf17="f",tf12="f"), ab_=dict(ab1="a",ab2="a",ab9="b"), sub=["tech"],
      expect=["software","developer","programmer","data","computer","cloud","web"]),
 dict(name="Hands-on electrician type", field="trades", edu="0", years="2", enjoy=dict(R=5,I=4,A=2,S=2,E=2,C=3), ab=dict(R=5,I=3,A=2,S=2,E=2,C=3),
      b5=dict(E=3,A=3,C=4,N=4,O=3), sl=dict(s_travel=10,s_coding=5,s_comm=0,s_hours=50,s_onsite=100,s_people=30,s_school=3,s_minpay=45,s_target=95),
      tf=dict(tf17="t",tf15="f",tf2="t",tf8="t",tf14="t"), ab_=dict(ab1="a",ab12="a"), sub=["electric","build","machines"],
      expect=["electric","line install","wiring","trades","hvac","heating"]),
 dict(name="Money-driven salesperson", field="sales", edu="2", years="2", enjoy=dict(R=1,I=2,A=2,S=3,E=5,C=2), ab=dict(R=1,I=2,A=3,S=3,E=5,C=2),
      b5=dict(E=5,A=3,C=3,N=4,O=3), sl=dict(s_travel=30,s_coding=0,s_comm=80,s_hours=55,s_onsite=50,s_people=90,s_school=1,s_minpay=60,s_target=200),
      tf=dict(tf2="f",tf5="t",tf9="t",tf15="f",tf16="f"), ab_=dict(ab1="b",ab11="b",ab3="a",ab7="b"), sub=["money"],
      expect=["sales","account","real estate","advisor","broker","agent"]),
 dict(name="Elementary teacher type", field="education", edu="2", years="2", enjoy=dict(R=2,I=3,A=4,S=5,E=2,C=3), ab=dict(R=2,I=3,A=3,S=5,E=2,C=3),
      b5=dict(E=4,A=5,C=4,N=3,O=4), sl=dict(s_travel=0,s_coding=0,s_comm=0,s_hours=45,s_onsite=90,s_people=90,s_school=3,s_minpay=40,s_target=65),
      tf=dict(tf16="t",tf12="t",tf5="t",tf2="t"), ab_=dict(ab3="b"), sub=["kids","teach"],
      expect=["teacher","school","instructional","tutor","childcare"]),
 dict(name="Graphic artist", field="creative", edu="2", years="2", enjoy=dict(R=2,I=2,A=5,S=2,E=3,C=1), ab=dict(R=2,I=2,A=5,S=2,E=2,C=2),
      b5=dict(E=3,A=3,C=3,N=3,O=5), sl=dict(s_travel=5,s_coding=20,s_comm=0,s_hours=42,s_onsite=30,s_people=35,s_school=1,s_minpay=45,s_target=85),
      tf=dict(tf15="f",tf2="t",tf13="t",tf17="f"), ab_=dict(ab1="a",ab3="b"), sub=["art","media"],
      expect=["design","artist","art director","animator","video","photo","graphic"]),
 dict(name="Detail-oriented accountant", field="finance", edu="2", years="2", enjoy=dict(R=1,I=4,A=1,S=2,E=3,C=5), ab=dict(R=1,I=4,A=1,S=2,E=2,C=5),
      b5=dict(E=2,A=3,C=5,N=3,O=2), sl=dict(s_travel=5,s_coding=20,s_comm=0,s_hours=45,s_onsite=30,s_people=30,s_school=3,s_minpay=55,s_target=110),
      tf=dict(tf15="t",tf2="t",tf1="f",tf13="f",tf17="f"), ab_=dict(ab2="a",ab7="a"), sub=["money"],
      expect=["accountant","auditor","bookkeep","financial","budget","tax","actuar"]),
 dict(name="Chef / food lover", field="service", edu="0", years="5", enjoy=dict(R=4,I=2,A=4,S=3,E=4,C=2), ab=dict(R=4,I=2,A=4,S=3,E=3,C=2),
      b5=dict(E=4,A=3,C=3,N=3,O=4), sl=dict(s_travel=0,s_coding=0,s_comm=10,s_hours=55,s_onsite=100,s_people=60,s_school=1,s_minpay=40,s_target=80),
      tf=dict(tf17="t",tf9="t",tf15="f",tf3="t"), ab_=dict(ab1="a"), sub=["food"],
      expect=["chef","cook","baker","food","restaurant","bartender"]),
 dict(name="Animal lover", field="general", edu="1", years="0.5", enjoy=dict(R=4,I=4,A=2,S=4,E=1,C=2), ab=dict(R=3,I=3,A=2,S=3,E=1,C=2),
      b5=dict(E=3,A=5,C=4,N=3,O=4), sl=dict(s_travel=0,s_coding=0,s_comm=0,s_hours=42,s_onsite=95,s_people=40,s_school=3,s_minpay=35,s_target=70),
      tf=dict(tf16="t",tf17="t",tf15="f",tf2="t"), ab_=dict(ab3="b"), sub=["animals","health"],
      expect=["veterinar","animal","zoolog"]),
 dict(name="Outdoors / nature", field="general", edu="1", years="2", enjoy=dict(R=5,I=4,A=2,S=2,E=1,C=2), ab=dict(R=4,I=3,A=2,S=2,E=1,C=2),
      b5=dict(E=2,A=3,C=3,N=4,O=4), sl=dict(s_travel=20,s_coding=0,s_comm=0,s_hours=45,s_onsite=100,s_people=20,s_school=2,s_minpay=40,s_target=70),
      tf=dict(tf17="t",tf15="f",tf2="t"), ab_=dict(ab1="a"), sub=["nature"],
      expect=["forest","conservation","farm","landscap","tree","agricultur","wildlife","range","fish","soil"]),
 dict(name="Future lawyer", field="legal", edu="2", years="2", enjoy=dict(R=1,I=4,A=3,S=3,E=5,C=4), ab=dict(R=1,I=4,A=3,S=3,E=4,C=4),
      b5=dict(E=4,A=3,C=5,N=3,O=4), sl=dict(s_travel=10,s_coding=0,s_comm=0,s_hours=55,s_onsite=50,s_people=60,s_school=4,s_minpay=60,s_target=180),
      tf=dict(tf5="t",tf9="t",tf8="f",tf2="t"), ab_=dict(ab2="a"), sub=["law"], field_answers=dict(lg1=0),
      expect=["attorney","lawyer","judge","paralegal","legal"]),
 dict(name="Truck driver type", field="general", edu="0", years="5", enjoy=dict(R=4,I=1,A=1,S=1,E=2,C=3), ab=dict(R=4,I=2,A=1,S=2,E=2,C=3),
      b5=dict(E=2,A=3,C=4,N=4,O=2), sl=dict(s_travel=70,s_coding=0,s_comm=0,s_hours=55,s_onsite=100,s_people=10,s_school=1,s_minpay=45,s_target=75),
      tf=dict(tf17="t",tf15="f",tf5="f",tf2="t",tf7="f"), ab_=dict(), sub=["transport"],
      expect=["truck","driver","delivery","bus","locomotive","transport"]),
 dict(name="Business owner / president", field="exec", edu="2", years="18", enjoy=dict(R=2,I=3,A=2,S=3,E=5,C=3), ab=dict(R=2,I=3,A=2,S=4,E=5,C=4),
      b5=dict(E=5,A=3,C=4,N=4,O=4), sl=dict(s_travel=30,s_coding=0,s_comm=40,s_hours=55,s_onsite=60,s_people=80,s_school=0,s_minpay=120,s_target=300),
      tf=dict(tf7="t",tf5="t",tf9="t",tf16="f"), ab_=dict(ab1="b",ab7="b"), sub=["money"],
      expect=["chief exec","general and operations","manager","entrepreneur","consult","sales manager"]),
 dict(name="First responder", field="publicsafety", edu="1", years="2", enjoy=dict(R=5,I=3,A=1,S=4,E=3,C=2), ab=dict(R=4,I=3,A=1,S=4,E=3,C=2),
      b5=dict(E=4,A=4,C=4,N=5,O=3), sl=dict(s_travel=0,s_coding=0,s_comm=0,s_hours=55,s_onsite=100,s_people=70,s_school=2,s_minpay=45,s_target=80),
      tf=dict(tf17="t",tf3="t",tf9="t",tf16="t",tf15="f"), ab_=dict(), sub=["safety","health"],
      expect=["firefight","police","emt","paramedic","public safety","sheriff","dispatcher","emergency"]),
 dict(name="Sports business", field="sports", edu="2", years="2", enjoy=dict(R=2,I=3,A=3,S=4,E=5,C=3), ab=dict(R=2,I=3,A=3,S=4,E=4,C=3),
      b5=dict(E=5,A=4,C=4,N=3,O=4), sl=dict(s_travel=35,s_coding=5,s_comm=35,s_hours=52,s_onsite=70,s_people=85,s_school=1,s_minpay=45,s_target=110),
      tf=dict(tf5="t",tf9="t",tf2="f",tf15="f"), ab_=dict(ab1="b",ab3="b"), sub=["sports","media"],
      expect=["athlet","coach","sports","scout","fitness","recreation","umpire","agents and business managers"]),
 dict(name="Part-time seeker (low hours)", field="general", edu="1", years="5", enjoy=dict(R=3,I=3,A=3,S=4,E=2,C=4), ab=dict(R=3,I=3,A=3,S=4,E=2,C=4),
      b5=dict(E=3,A=4,C=4,N=3,O=3), sl=dict(s_travel=0,s_coding=0,s_comm=0,s_hours=24,s_onsite=50,s_people=55,s_school=0,s_minpay=30,s_target=50),
      tf=dict(tf3="f",tf9="f",tf15="t",tf2="t"), ab_=dict(ab1="a"), sub=[],
      expect=[], no_flag="Long hours are common"),
 dict(name="Career changer, 10 years elsewhere", field="other", edu="2", years="10", stage="changer",
      enjoy=dict(R=2,I=4,A=3,S=4,E=3,C=4), ab=dict(R=2,I=3,A=2,S=3,E=3,C=4),
      b5=dict(E=3,A=4,C=4,N=3,O=4), sl=dict(s_travel=5,s_coding=25,s_comm=0,s_hours=42,s_onsite=35,s_people=55,s_school=3,s_minpay=50,s_target=95),
      tf=dict(tf2="t",tf15="t",tf5="f"), ab_=dict(ab2="a"), sub=["tech","money"],
      expect=["analyst","account","administrat","manager","specialist","technician","coordinator","operations"], no_flag="Long hours are common"),
 dict(name="Early-career IT help desk", field="tech", edu="1", years="2", enjoy=dict(R=3,I=4,A=2,S=4,E=3,C=4), ab=dict(R=3,I=4,A=2,S=4,E=3,C=4),
      b5=dict(E=3,A=4,C=4,N=4,O=3), sl=dict(s_coding=35,s_comm=0,s_hours=42,s_onsite=60,s_people=70,s_school=2,s_minpay=50,s_target=95),
      tf=dict(tf2="t",tf15="t",tf17="f"), ab_=dict(ab2="a"), sub=["tech","sports","law","money","hosp","safety"],
      expect=["business systems analyst","implementation consultant"]),
 dict(name="Undecided new grad (all middle)", field="general", edu="2", years="0.5", enjoy=dict(R=3,I=3,A=3,S=3,E=3,C=3), ab=dict(R=3,I=3,A=3,S=3,E=3,C=3),
      b5=dict(E=3,A=3,C=3,N=3,O=3), sl={}, tf={}, ab_={}, sub=[], expect=[]),
]

def run(path, verbose):
    out=[]
    httpd,base=serve(os.path.dirname(path))
    with sync_playwright() as p:
        b=p.chromium.launch(); pg=b.new_page(); pg.goto(base+os.path.basename(path))
        pg.wait_for_function("typeof RESEARCH_INDEX!=='undefined'&&RESEARCH_INDEX!==null",timeout=20000)
        for per in P:
            r=pg.evaluate("""(per)=>{state.answers={};const A=state.answers;
              state.profile=Object.assign(blankProfile(),{stage:per.stage||"early",years:per.years,edu:per.edu,field:per.field});
              for(const it of allItems()){
                if(it.t==="lik"&&it.ri){A[it.id]=per.enjoy[it.ri];A[it.id+"_ab"]=per.ab[it.ri]}
                else if(it.t==="lik"){const v=per.b5[it.b5];A[it.id]=it.k>0?v:6-v}
                else if(it.t==="sl"&&it.id in per.sl)A[it.id]=per.sl[it.id];
                else if(it.t==="tf"&&per.tf[it.id])A[it.id]=per.tf[it.id];
                else if(it.t==="ab"&&per.ab_[it.id])A[it.id]=per.ab_[it.id];
                else if(it.t==="pick"&&per.sub.length)A[it.id]=per.sub;
                else if(it.t==="rank")A[it.id]=VALUES.map(v=>v[0]);
                else if(per.field_answers&&it.id in per.field_answers)A[it.id]=per.field_answers[it.id];
              }
              const {scored,ready}=analyze();
              // Check what a person actually sees: the ten cards after near-copies are folded
              // together, with each card's folded variants counted as part of that card.
              const groups=groupFamilies(scored,10);
              return {ready:ready.ready,spread:groups[0].s.fit-groups[groups.length-1].s.fit,
                top:groups.map(g=>({n:familyName(g),all:[g.s,...g.more].map(x=>x.car.n),fit:g.s.fit,why:g.s.why,flags:g.s.flags}))}}""",per)
            # An expected career has to land in the top 3: that is what a person actually reads.
            top3=[n.lower() for t in r["top"][:3] for n in t["all"]]
            names=[n.lower() for t in r["top"] for n in t["all"]]
            hit=[e for e in per["expect"] if any(e in n for n in top3)]
            ok=(not per["expect"]) or bool(hit)
            why=""
            if per["expect"] and not hit:
                deep=[(i+1,e) for e in per["expect"] for i,n in enumerate(names) if e in n]
                why=" [expected only at rank "+str(min(deep)[0])+"]" if deep else " [nothing expected in the top 10]"
            nf=per.get("no_flag")
            if nf:
                bad=[t["n"] for t in r["top"][:3] if any(nf.lower() in f.lower() for f in t["flags"])]
                if bad: ok=False; why+=" [flagged \""+nf+"\": "+", ".join(bad)+"]"
            out.append((per["name"],ok,r))
            print(("OK  " if ok else "MISS")+" "+per["name"]+f' (top-10 spread {r["spread"]})'+": "+"; ".join(f'{t["n"][:30]}{"+"+str(len(t["all"])-1) if len(t["all"])>1 else ""} {t["fit"]}' for t in r["top"][:6])+why)
            if verbose:
                for t in r["top"][:3]: print("      why:",t["why"],"| flags:",t["flags"])
        b.close()
    httpd.shutdown()
    return out

if __name__=="__main__":
    path=os.path.abspath(next((a for a in sys.argv[1:] if not a.startswith("--")),os.path.join(os.path.dirname(os.path.abspath(__file__)),"..","index.html")))
    res=run(path,"--verbose" in sys.argv)
    missed=[n for n,ok,_ in res if not ok]
    print(f"\n{len(res)-len(missed)}/{len(res)} personas got a sensible top 3")
    # Each persona is a real pass/fail: its `expect` list either shows up in the top 3 or it
    # does not. Exit non-zero on a miss so the check can gate a pull request, instead of the
    # result being a line of output somebody has to notice.
    if missed:
        print("MISS: "+", ".join(missed))
        sys.exit(1)
