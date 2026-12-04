/* NOVA STEP · cálculos comerciales compartidos (centavos enteros).
   Las reglas de Firestore vuelven a validar el resultado y los contadores. */
(function(root){'use strict';
const toCents=n=>Math.round(Number(n)*100);
const cash=n=>new Intl.NumberFormat('es-MX',{style:'currency',currency:'MXN'}).format(n/100);
const ms=t=>t?.toMillis?.()??(typeof t==='number'?t:NaN);
const code=v=>String(v||'').trim().toUpperCase();
const validCode=v=>/^[A-Z0-9_-]{3,30}$/.test(v);
function active(p,now=Date.now()){return p?.activo===true&&ms(p.desde)<=now&&now<ms(p.hasta);}
function matches(p,product,id){return !!product&&(p.ambito==='todos'||p.objetivos?.includes(p.ambito==='marca'?product.marcaId:p.ambito==='categoria'?product.categoriaId:id));}
function total(items){return items.reduce((s,l)=>s+toCents(l.precio)*l.cantidad,0);}
function compute(p,items,products,now=Date.now()){
 if(!active(p,now))return null;
 const bases=items.map(l=>matches(p,products.get(l.id),l.id)?toCents(l.precio)*l.cantidad:0), base=bases.reduce((a,b)=>a+b,0);
 if(!Number.isSafeInteger(base)||base<=0||base<p.minimoCentavos)return null;
 const fixed=Math.min(p.valor,base-1);
 const descuentos=bases.map(b=>p.tipo==='porcentaje'?Math.floor(b*p.valor/100):Number(BigInt(b)*BigInt(fixed)/BigInt(base)));
 const descuentoCentavos=descuentos.reduce((a,b)=>a+b,0), totalCentavos=total(items)-descuentoCentavos;
 if(descuentoCentavos<=0||totalCentavos<=0)return null;
 return {id:p.id,revision:p.revision,nombre:p.nombre,codigo:p.codigo||'',bases,descuentos,descuentoCentavos,totalCentavos};
}
function best(campaigns,items,products,coupon='',now=Date.now()){return campaigns.filter(p=>coupon?p.modo==='cupon'&&p.codigo===coupon:p.modo==='automatica').map(p=>compute(p,items,products,now)).filter(Boolean).sort((a,b)=>b.descuentoCentavos-a.descuentoCentavos||a.id.localeCompare(b.id))[0]||null;}
async function load(db,uid=null,server=false){
 const snap=await db.collection('campanasPromocion').get(server?{source:'server'}:undefined);
 const campaigns=snap.docs.map(d=>({...d.data(),id:d.id})).filter(p=>active(p));
 if(!uid)return campaigns.filter(p=>p.segmento==='Todos'&&p.modo==='automatica');
 const results=await Promise.all(campaigns.map(async p=>{const ref=db.collection('usosPromociones').doc(p.id),opt=server?{source:'server'}:undefined;
  const [g,u,grant]=await Promise.all([ref.get(opt),ref.collection('clientes').doc(uid).get(opt),p.segmento==='Todos'?Promise.resolve(null):db.collection('campanasPromocion').doc(p.id).collection('beneficiarios').doc(uid).get(opt)]);
  return (p.segmento==='Todos'||grant?.data()?.revision===p.revision)&&(g.data()?.cantidad||0)<p.limite&&(u.data()?.cantidad||0)<p.porCliente?p:null;
 }));return results.filter(Boolean);
}
async function consume(tx,db,uid,orderId,selection,items,products){
 if(!selection)return null;if(!uid)throw Error('Inicia sesión para utilizar promociones.');
 const pr=db.collection('campanasPromocion').doc(selection.id),gr=db.collection('usosPromociones').doc(selection.id),ur=gr.collection('clientes').doc(uid);
 const [ps,gs,us]=await Promise.all([tx.get(pr),tx.get(gr),tx.get(ur)]);if(!ps.exists)throw Error('La promoción ya no existe.');const p={...ps.data(),id:ps.id};
 if(p.segmento!=='Todos'){const grant=await tx.get(pr.collection('beneficiarios').doc(uid));if(grant.data()?.revision!==p.revision)throw Error('La promoción ya no está disponible para tu cuenta.');}
 const global=gs.data()?.cantidad||0,own=us.data()?.cantidad||0;
 const fresh=compute(p,items,products);if(global>=p.limite||own>=p.porCliente||!fresh||JSON.stringify(fresh)!==JSON.stringify(selection))throw Error('La promoción cambió o alcanzó su límite. Actualiza el descuento antes de registrar.');
 const stamp=firebase.firestore.FieldValue.serverTimestamp();
 tx.set(gr,{cantidad:global+1,ultimoPedido:orderId,fecha:stamp});tx.set(ur,{cantidad:own+1,ultimoPedido:orderId,fecha:stamp});return fresh;
}
function orderNet(o){return o?.promocion?.totalCentavos??toCents(o?.subtotal);}
function lineNet(o,i){const l=o.productos[i];return toCents(l.precio)*l.cantidad-(o.promocion?.descuentos?.[i]||0);}
root.NovaPromo={toCents,cash,ms,code,validCode,active,matches,total,compute,best,load,consume,orderNet,lineNet};
if(typeof module!=='undefined')module.exports=root.NovaPromo;
})(typeof globalThis!=='undefined'?globalThis:window);
