/* =====================================================================
   CONFIG SUPABASE  —  À REMPLIR
   ---------------------------------------------------------------------
   1) Crée un projet gratuit sur https://supabase.com
   2) Dans le tableau de bord : Settings (⚙️) → API
        • "Project URL"      -> colle-le dans SUPABASE_URL
        • "Project API keys" -> clé "anon public" -> SUPABASE_ANON_KEY
      (la clé "anon public" est faite pour être exposée côté navigateur :
       elle est protégée par les règles RLS de la base. NE METS JAMAIS la
       clé "service_role" ici.)
   3) Ouvre l'éditeur SQL de Supabase et exécute le contenu de
      supabase-schema.sql (crée la table + la sécurité).
   4) (Confort) Authentication → Providers → Email : tu peux désactiver
      "Confirm email" pour permettre la connexion immédiate après inscription.

   Tant que ces deux valeurs sont vides, l'application fonctionne en
   mode LOCAL (profil stocké sur l'appareil, sans cloud).
   ===================================================================== */
window.SUPABASE_URL = "https://hjbmeediobbylacktdvi.supabase.co";
window.SUPABASE_ANON_KEY = "sb_publishable_1jnQBLDR4K-5u4LqrCKqeQ_GP_R1vWr";
