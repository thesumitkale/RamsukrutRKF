export function cricketSquads(rows){
    const buckets=Array.from({length:6},()=>new Map());
    const z=["Z-0028 Z-0013 Z-0041 Z-0155 Z-0051 Z-0199 0077 Z-0067","Z-0075 Z-0029 Z-0020 Z-0001 Z-005 Z-0071 Z-0073 Z-0011 Z-0062"].map(s=>s.split(" "));
    const fixed={"Z-0199":"Prasad Giri","0077":"Pritam Jadhav","Z-0067":"Rohit Deshpande"};
    for(const row of rows){if(row.removed_at)continue;
      const id=String(row.employee_id||"").trim().toUpperCase(),team=String(row.cricket_team||"").trim().toLowerCase(),zh=/zentrum/i.test(row.company);
      let n=zh&&z[0].includes(id)?2:zh&&z[1].includes(id)?5:-1;
      if(n<0 && /company/i.test(row.cricket))n=["vervotech challengers","dhiti dhurandars","zh-spartans","zeal strikers","baazigar","zh-titans"].indexOf(team);
      const name=(zh&&fixed[id])||String(row.name||"").trim().toLowerCase().replace(/\b[a-z]/g,s=>s.toUpperCase());
      if(n>=0 && name)buckets[n].set(id||name,name);
    }
 for(const name of ['Prateek','Nisarg']){
   if(![...buckets[0].values()].some(v=>v.split(/\s+/)[0].toLowerCase()===name.toLowerCase()))buckets[0].set('matchday:'+name,name);
 }
 return buckets.map((m,i)=>[...new Set([...m.values(),...(i===5?["Hrushikesh Zade"]:[])])].sort());
}
