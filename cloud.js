/* =====================================================================
   OUTLAWS TCG — Couche Cloud (Supabase : auth + sauvegarde)
   Expose window.Cloud. Si Supabase n'est pas configuré (clés vides) ou
   si le SDK n'a pas pu charger, Cloud.enabled = false et l'app retombe
   en mode local.
   ===================================================================== */
window.Cloud = (function(){
  const url = window.SUPABASE_URL, key = window.SUPABASE_ANON_KEY;
  const hasSDK = !!(window.supabase && window.supabase.createClient);
  const enabled = !!(url && key && hasSDK);
  let client = enabled ? window.supabase.createClient(url, key, {
    auth: { persistSession: true, autoRefreshToken: true }
  }) : null;
  let user = null;
  let saveTimer = null;

  return {
    enabled,
    client,
    getUser(){ return user; },

    /* récupère la session existante (reconnexion auto) */
    async init(){
      if(!enabled) return null;
      const { data } = await client.auth.getSession();
      user = data.session ? data.session.user : null;
      return user;
    },

    /* inscription email + mot de passe.
       Retourne { needsConfirm:true } si Supabase exige une confirmation e-mail. */
    async signUp(email, password){
      const { data, error } = await client.auth.signUp({ email, password });
      if(error) throw error;
      user = data.user;
      const needsConfirm = !data.session; // pas de session => confirmation e-mail requise
      return { user: data.user, needsConfirm };
    },

    async signIn(email, password){
      const { data, error } = await client.auth.signInWithPassword({ email, password });
      if(error) throw error;
      user = data.user;
      return data.user;
    },

    async signOut(){
      if(client) await client.auth.signOut();
      user = null;
    },

    /* envoie un e-mail de réinitialisation de mot de passe */
    async resetPassword(email){
      const redirectTo = location.origin + location.pathname;
      const { error } = await client.auth.resetPasswordForEmail(email, { redirectTo });
      if(error) throw error;
    },

    /* définit un nouveau mot de passe (session de récupération active) */
    async updatePassword(password){
      const { data, error } = await client.auth.updateUser({ password });
      if(error) throw error;
      if(data && data.user) user = data.user;
      return data;
    },

    /* déclenche cb() quand l'utilisateur revient via un lien de récupération */
    onRecovery(cb){
      if(!enabled) return;
      client.auth.onAuthStateChange((event, session)=>{
        if(event === "PASSWORD_RECOVERY"){ if(session && session.user) user = session.user; cb(); }
      });
    },

    /* charge la sauvegarde cloud du joueur (ou null si aucune) */
    async load(){
      if(!enabled || !user) return null;
      const { data, error } = await client
        .from("saves").select("data").eq("user_id", user.id).maybeSingle();
      if(error){ console.warn("[cloud] load:", error.message); return null; }
      return data ? data.data : null;
    },

    /* sauvegarde (upsert) avec anti-rebond pour ne pas spammer la base */
    save(state){
      if(!enabled || !user) return;
      clearTimeout(saveTimer);
      saveTimer = setTimeout(async ()=>{
        try{
          await client.from("saves").upsert({
            user_id: user.id, data: state, updated_at: new Date().toISOString()
          });
        }catch(e){ console.warn("[cloud] save:", e.message||e); }
      }, 700);
    }
  };
})();
