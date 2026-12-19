-- À exécuter une fois dans SQL Editor.
-- Les mots de la transition « Pro → Personne » avaient été enregistrés depuis l'admin
-- avec l'ancienne liste (Livres, Art, Voyages, Musique). On retire ces anciennes versions :
-- le site reprend les textes par défaut (FR : Langues, Livres, Passions, Voyages — Pro → Personne ;
-- EN : Languages, Books, Passions, Travel — Pro → Person). Tu pourras toujours les modifier dans l'admin.

delete from public.ui_texts where key in ('human.reveal', 'human.to', 'human.from');

notify pgrst, 'reload schema';
