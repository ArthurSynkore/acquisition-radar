/* Lemonspy : comptes (Supabase Auth) + paiement (Stripe Payment Links).
   Clé publiable uniquement : la base est protégée par RLS, le plan n'est modifiable que par le webhook Stripe. */
(function(){
  const SB_URL = "https://bygvsypgbkurcshwybai.supabase.co";
  const SB_KEY = "sb_publishable_feD6KIKZytaOQvVug27JyA_apuwx844";
  const PAY = {
    pro: "https://buy.stripe.com/7sYdR9aencal16ofph9fW05",
    agency: "https://buy.stripe.com/3cIdR9euDa2ddTa3Gz9fW06",
    // annuel : liens Stripe à créer (Pro 468 $/an, Agency 1 428 $/an). Vide = repli sur le mensuel.
    pro_y: "",
    agency_y: "",
    portal: "https://billing.stripe.com/p/login/8x2aEX9aj5LX3ew1yr9fW00"
  };
  const sb = window.supabase.createClient(SB_URL, SB_KEY, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } });
  const LS = { get:(k,d)=>{ try{ const v = JSON.parse(localStorage.getItem(k)); return v ?? d; }catch(e){ return d; } }, set:(k,v)=>localStorage.setItem(k, JSON.stringify(v)) };
  const nice = m => {
    m = String(m || "");
    if(/invalid login/i.test(m)) return "Wrong email or password.";
    if(/already registered|already exists/i.test(m)) return "This email already has an account. Log in instead.";
    if(/password.*(6|characters)/i.test(m)) return "Use at least 6 characters for your password.";
    if(/email.*not.*confirmed/i.test(m)) return "Confirm your email first: check your inbox.";
    if(/rate limit|too many|security purposes/i.test(m)) return "Too many attempts. Wait a minute and try again.";
    if(/token.*(expired|invalid)|otp/i.test(m)) return "This code is wrong or expired. Ask for a new one.";
    if(/provider is not enabled|unsupported provider/i.test(m)) return "This sign-in option isn't switched on yet. Use your email for now.";
    if(/access_denied|cancel/i.test(m)) return "Sign-in was cancelled. Try again or use your email.";
    return m || "Something went wrong. Try again.";
  };
  let profileCache = null;

  const Auth = {
    sb, PAY,
    async user(){ const { data } = await sb.auth.getSession(); return data.session ? data.session.user : null; },
    async profile(force){
      if(profileCache && !force) return profileCache;
      const u = await Auth.user(); if(!u) return null;
      const { data } = await sb.from("profiles").select("*").eq("id", u.id).maybeSingle();
      const meta = u.user_metadata || {}, metaName = String(meta.name || meta.full_name || meta.given_name || "").trim().split(/\s+/)[0] || "";
      profileCache = data || { id:u.id, email:u.email, name:metaName, plan:"free", is_dev:false };
      // compte Google / Apple : le prénom vient du fournisseur
      if(data && !data.name && metaName){ profileCache = Object.assign({}, data, { name:metaName }); sb.from("profiles").update({ name:metaName }).eq("id", u.id).then(() => {}, () => {}); }
      Auth.mirror(profileCache); return profileCache;
    },
    // garde la copie locale (radar_user) que l'interface lit déjà
    mirror(p){ if(!p) return; LS.set("radar_user", { id:p.id, name:p.name || "", email:p.email || "", plan:p.plan || "free", dev:!!p.is_dev, real:true }); },
    async signUp(name, email, password){
      const { data, error } = await sb.auth.signUp({ email, password, options:{ data:{ name }, emailRedirectTo: location.origin + "/app/" } });
      if(error) throw new Error(nice(error.message));
      if(data.session){ await Auth.profile(true); return { session:true }; }
      LS.set("radar_user", { name, email, plan:"free", pending:true });
      return { session:false };
    },
    async signIn(email, password){
      const { error } = await sb.auth.signInWithPassword({ email, password });
      if(error) throw new Error(nice(error.message));
      await Auth.profile(true); return true;
    },
    // Google / Apple (OAuth : connexion déléguée au fournisseur). Les options actives sont lues dans les réglages Supabase.
    providers:null,
    async enabled(){
      if(Auth.providers) return Auth.providers;
      try{ const r = await fetch(SB_URL + "/auth/v1/settings", { headers:{ apikey:SB_KEY } }); Auth.providers = (await r.json()).external || {}; }
      catch(e){ Auth.providers = {}; }
      return Auth.providers;
    },
    async oauth(provider, back){
      const { error } = await sb.auth.signInWithOAuth({ provider, options:{ redirectTo: back || (location.origin + "/?oauth=1"), queryParams: provider === "google" ? { prompt:"select_account" } : undefined } });
      if(error) throw new Error(nice(error.message)); return true;
    },
    async deleteScan(id){ const u = await Auth.user(); if(!u || !id) return false; const { error } = await sb.from("scans").delete().eq("id", id).eq("user_id", u.id); return !error; },
    async reset(email){
      const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: location.origin + "/app/?reset=1" });
      if(error) throw new Error(nice(error.message)); return true;
    },
    // code à 6 chiffres reçu par email (modèle "Confirm signup" de Supabase avec {{ .Token }})
    async verifyCode(email, code){
      const { data, error } = await sb.auth.verifyOtp({ email, token:String(code).replace(/\s/g, ""), type:"signup" });
      if(error) throw new Error(nice(error.message));
      await Auth.profile(true); return !!data.session;
    },
    async resendCode(email){ const { error } = await sb.auth.resend({ type:"signup", email }); if(error) throw new Error(nice(error.message)); return true; },
    async token(){ const { data } = await sb.auth.getSession(); return data.session ? data.session.access_token : null; },
    // ticket de scan : n8n vérifie le compte, l'email confirmé, 1 scan gratuit à vie (ou le quota Pro)
    async ticket(competitors){
      const at = await Auth.token(); if(!at) return { ok:false, reason:"login" };
      return fetch("https://n8n.webstorm.fr/webhook/acq-free-scan", { method:"POST", headers:{"Content-Type":"application/json"},
        body:JSON.stringify({ at, competitors:(competitors || []).map(c => ({ domain:c.domain })) }) })
        .then(r => r.json()).catch(() => ({ ok:false, reason:"network" }));
    },
    async signOut(){ await sb.auth.signOut(); profileCache = null; localStorage.removeItem("radar_user"); },
    async setName(name){ const p = await Auth.profile(); if(!p) return; await sb.from("profiles").update({ name }).eq("id", p.id); profileCache = null; return Auth.profile(true); },
    async setEmail(email){ const { error } = await sb.auth.updateUser({ email }); if(error) throw new Error(nice(error.message)); return true; },
    async devPlan(plan){ const { error } = await sb.rpc("set_dev_plan", { p:plan }); if(error) throw new Error(error.message); profileCache = null; return Auth.profile(true); },
    // scans
    async saveScan(o){
      const u = await Auth.user(); if(!u || !o || o.test) return null;
      const row = { user_id:u.id, input:o.input || "", product:o.product || null, competitors:o.competitors || null, spy:o.spy || null, short:o.short || null };
      if(o.scan_id){ await sb.from("scans").update(row).eq("id", o.scan_id); return o.scan_id; }
      const { data } = await sb.from("scans").insert(row).select("id").single();
      return data ? data.id : null;
    },
    async latestScan(){
      const u = await Auth.user(); if(!u) return null;
      const { data } = await sb.from("scans").select("*").eq("user_id", u.id).order("created_at", { ascending:false }).limit(1).maybeSingle();
      if(!data) return null;
      return { ok:true, scan_id:data.id, input:data.input, product:data.product, competitors:data.competitors || [], spy:data.spy || [], short:data.short || undefined, at:data.created_at };
    },
    // toutes les recherches du compte (métadonnées) et chargement d'une recherche
    async listScans(){
      const u = await Auth.user(); if(!u) return [];
      const { data } = await sb.from("scans").select("id,input,product,competitors,created_at").eq("user_id", u.id).order("created_at", { ascending:false }).limit(30);
      return (data || []).map(d => ({ scan_id:d.id, name:(d.product && d.product.name) || d.input, domain:(d.product && d.product.domain) || d.input, at:d.created_at, n:(d.competitors || []).length }));
    },
    async loadScan(id){
      const { data } = await sb.from("scans").select("*").eq("id", id).maybeSingle();
      if(!data) return null;
      return { ok:true, scan_id:data.id, input:data.input, product:data.product, competitors:data.competitors || [], spy:data.spy || [], short:data.short || undefined, at:data.created_at };
    },
    // posts enregistrés, liés au compte (table saved_posts) : rien ne casse si la table n'existe pas encore
    async savedList(){
      const u = await Auth.user(); if(!u) return null;
      const { data, error } = await sb.from("saved_posts").select("url,data,created_at").eq("user_id", u.id).order("created_at", { ascending:false }).limit(500);
      return error ? null : (data || []);
    },
    async savedSet(url, data, on){
      const u = await Auth.user(); if(!u) return false;
      const q = on ? sb.from("saved_posts").upsert({ user_id:u.id, url, data }, { onConflict:"user_id,url" }) : sb.from("saved_posts").delete().eq("user_id", u.id).eq("url", url);
      const { error } = await q; return !error;
    },
    // paiement
    async checkout(plan){
      const p = await Auth.profile(true); const link = PAY[plan] || PAY[String(plan).replace(/_y$/, "")] || PAY.pro;
      if(!p) return false;
      location.href = link + "?client_reference_id=" + encodeURIComponent(p.id) + "&prefilled_email=" + encodeURIComponent(p.email || "");
      return true;
    },
    async portal(){ const p = await Auth.profile(); location.href = PAY.portal + (p && p.email ? "?prefilled_email=" + encodeURIComponent(p.email) : ""); }
  };
  sb.auth.onAuthStateChange((ev) => { if(ev === "SIGNED_OUT"){ profileCache = null; } });
  window.LSAuth = Auth;
})();
