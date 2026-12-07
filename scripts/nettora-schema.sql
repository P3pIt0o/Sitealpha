-- Démo Nettora Pro (marque fictive) — schéma et gamme de produits fictive.
-- Base dédiée « nettora-demo » (Vercel Storage, projet sitealpha). Rejouable sans risque.

CREATE TABLE IF NOT EXISTS produits (
  id SERIAL PRIMARY KEY,
  ref TEXT UNIQUE NOT NULL,
  nom TEXT NOT NULL,
  usage TEXT NOT NULL,
  cible TEXT NOT NULL,          -- types de clients concernés
  conditionnement TEXT NOT NULL,
  argument TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS prospects (
  id SERIAL PRIMARY KEY,
  entreprise TEXT NOT NULL,
  secteur TEXT NOT NULL,        -- laverie, station de lavage, hôtel, nettoyage…
  ville TEXT NOT NULL,
  site_web TEXT,
  source TEXT NOT NULL,         -- d'où vient l'information publique
  contact_nom TEXT,
  contact_email TEXT,
  telephone TEXT,
  statut TEXT NOT NULL DEFAULT 'à contacter', -- à contacter, contacté, à relancer, rendez-vous, client, sans suite
  raison TEXT,                  -- pourquoi l'appeler maintenant
  produits_conseilles TEXT[] DEFAULT '{}',
  prochaine_action DATE,
  cree_le TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (entreprise, ville)
);

CREATE TABLE IF NOT EXISTS activites (
  id SERIAL PRIMARY KEY,
  prospect_id INT REFERENCES prospects(id) ON DELETE CASCADE,
  auteur TEXT NOT NULL,         -- 'agent' ou nom du commercial
  type TEXT NOT NULL,           -- recherche, email_envoye, email_recu, note, relance, statut
  resume TEXT NOT NULL,
  cree_le TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS emails (
  id SERIAL PRIMARY KEY,
  prospect_id INT REFERENCES prospects(id) ON DELETE SET NULL,
  sens TEXT NOT NULL,           -- sortant, entrant
  destinataire TEXT NOT NULL,
  objet TEXT NOT NULL,
  corps TEXT NOT NULL,
  categorie TEXT,               -- commande, devis, question, relance, autre (tri des e-mails entrants)
  statut TEXT NOT NULL DEFAULT 'brouillon', -- brouillon, envoyé, reçu, traité
  cree_le TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS messages (
  id SERIAL PRIMARY KEY,
  canal TEXT NOT NULL,          -- logiciel, discord
  auteur TEXT NOT NULL,         -- 'vous' ou 'agent'
  texte TEXT NOT NULL,
  traite BOOLEAN NOT NULL DEFAULT false,
  cree_le TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS activites_recent ON activites (cree_le DESC);
CREATE INDEX IF NOT EXISTS messages_a_traiter ON messages (traite, cree_le);

INSERT INTO produits (ref, nom, usage, cible, conditionnement, argument) VALUES
 ('NT-101','Lessive Pro Concentrée','Lessive liquide pour machines de laverie','laverie, hôtel, pressing','Bidon 20 L','Dosage réduit : moins de produit par cycle'),
 ('NT-102','Assouplissant Fraîcheur Longue Durée','Assouplissant pour linge en libre-service','laverie, hôtel','Bidon 20 L','Parfum qui tient, apprécié des clients de laverie'),
 ('NT-201','Shampoing Carrosserie pH neutre','Lavage haute pression et portiques','station de lavage, detailing','Bidon 25 L','Ne raye pas, sans danger pour les cires'),
 ('NT-202','Prélavage Insectes & Saletés','Prélavage avant passage au rouleau','station de lavage','Bidon 25 L','Gain de temps au prélavage en été'),
 ('NT-301','Dégraissant Sols Industriels','Sols d''ateliers, garages, cuisines','nettoyage, restauration, garage','Bidon 10 L','Agit vite, rinçage facile'),
 ('NT-302','Désinfectant Surfaces Sans Rinçage','Surfaces de contact','hôtel, restauration, nettoyage','Bidon 5 L','Pas de rinçage, gain de temps'),
 ('NT-401','Détartrant Machines','Entretien des lave-linge et sèche-linge','laverie, hôtel','Bidon 5 L','Prolonge la durée de vie des machines'),
 ('NT-501','Nettoyant Vitres Sans Traces','Vitrines, baies vitrées','commerce, nettoyage, hôtel','Bidon 5 L','Séchage rapide sans traces')
ON CONFLICT (ref) DO NOTHING;

ALTER TABLE prospects ADD COLUMN IF NOT EXISTS telephone TEXT;
CREATE TABLE IF NOT EXISTS agent_cles (empreinte TEXT PRIMARY KEY, nom TEXT NOT NULL DEFAULT 'agent', cree_le TIMESTAMPTZ NOT NULL DEFAULT now());
