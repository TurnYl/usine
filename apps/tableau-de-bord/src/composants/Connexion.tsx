"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";

type Etape = "mdp" | "code" | "secours";
type Champ = "email" | "mdp" | "code";

const MESSAGES = {
  identifiants: "Adresse e-mail ou mot de passe incorrect. Vérifiez votre saisie.",
  code: "Ce code ne correspond pas. Les codes changent toutes les 30 secondes : saisissez le code affiché maintenant.",
  secours: "Ce code de secours a déjà servi ou n'existe pas.",
  indisponible: "Le service de connexion ne répond pas. Réessayez dans un instant.",
};

function Guerite() {
  // Guérite du bureau d'Anthony, volet baissé, voyant éteint : on reconnaît l'usine sans rien en montrer.
  return (
    <svg className="guerite" viewBox="0 0 96 72" width="192" height="144" aria-hidden="true">
      <rect x="8" y="64" width="80" height="6" className="f-fonte" />
      <rect x="14" y="20" width="68" height="44" className="g-mur trait" />
      <rect x="22" y="28" width="52" height="26" className="g-volet trait" />
      <rect x="22" y="34" width="52" height="2" className="f-fonte" />
      <rect x="22" y="40" width="52" height="2" className="f-fonte" />
      <rect x="22" y="46" width="52" height="2" className="f-fonte" />
      <rect x="8" y="12" width="80" height="10" className="g-toit trait" />
      <rect x="44" y="4" width="8" height="8" className="g-voyant trait" />
    </svg>
  );
}

export function Connexion({ retour, expire }: { retour: string; expire: boolean }) {
  const [etape, setEtape] = useState<Etape>("mdp");
  const [email, setEmail] = useState("");
  const [mdp, setMdp] = useState("");
  const [voir, setVoir] = useState(false);
  const [code, setCode] = useState("");
  const [envoi, setEnvoi] = useState(false);
  const [erreurs, setErreurs] = useState<Partial<Record<Champ, string>>>({});
  const [erreurEnvoi, setErreurEnvoi] = useState<string | null>(null);
  const [bloque, setBloque] = useState<{ jusqua: number } | null>(null);
  const [indisponible, setIndisponible] = useState(false);
  const [maintenant, setMaintenant] = useState(() => Date.now());
  const titreErreur = useRef<HTMLHeadingElement>(null);
  const titreEtape2 = useRef<HTMLHeadingElement>(null);
  const champEmail = useRef<HTMLInputElement>(null);
  const [annonce, setAnnonce] = useState("");

  useEffect(() => {
    champEmail.current?.focus();
  }, []);
  useEffect(() => {
    if (!bloque) return;
    const id = setInterval(() => {
      const t = Date.now();
      setMaintenant(t);
      if (t >= bloque.jusqua) setBloque(null);
    }, 60_000);
    return () => clearInterval(id);
  }, [bloque]);
  useEffect(() => {
    if (erreurEnvoi) titreErreur.current?.focus();
  }, [erreurEnvoi]);
  // Le changement d'étape place le focus sur le titre de l'étape 2 (maquettes § 1).
  useEffect(() => {
    if (etape === "code") titreEtape2.current?.focus();
  }, [etape]);

  async function poster(chemin: string, corps: unknown): Promise<{ statut: number; json: Record<string, unknown> | null }> {
    const r = await fetch(`/api/auth${chemin}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(corps),
      credentials: "same-origin",
    });
    return { statut: r.status, json: (await r.json().catch(() => null)) as Record<string, unknown> | null };
  }

  function traiterBlocage(json: Record<string, unknown> | null): boolean {
    const message = typeof json?.message === "string" ? json.message : "";
    const m = /Réessayez dans (\d+)/.exec(message);
    const minutes = m ? Number(m[1]) : 15;
    setBloque({ jusqua: Date.now() + minutes * 60_000 });
    setMaintenant(Date.now());
    return true;
  }

  async function envoyer(e: FormEvent) {
    e.preventDefault();
    setErreurEnvoi(null);
    setIndisponible(false);
    const champs: Partial<Record<Champ, string>> = {};
    if (etape === "mdp") {
      if (!email.trim()) champs.email = "Saisissez votre adresse e-mail.";
      if (!mdp) champs.mdp = "Saisissez votre mot de passe.";
    } else if (etape === "code" && !/^\d{6}$/.test(code.trim())) {
      champs.code = "Le code compte 6 chiffres.";
    } else if (etape === "secours" && !code.trim()) {
      champs.code = "Saisissez un code de secours.";
    }
    setErreurs(champs);
    if (Object.keys(champs).length > 0) {
      setErreurEnvoi("La connexion n'a pas abouti");
      return;
    }
    setEnvoi(true);
    try {
      if (etape === "mdp") {
        const r = await poster("/sign-in/email", { email: email.trim(), password: mdp, rememberMe: false });
        if (r.statut === 429) traiterBlocage(r.json);
        else if (r.statut === 200 && r.json?.twoFactorRedirect === true) {
          setEtape("code");
          setMdp("");
          setAnnonce("Étape 2 sur 2 : second facteur.");
        } else if (r.statut >= 500) setIndisponible(true);
        else {
          setErreurs({ mdp: MESSAGES.identifiants });
          setErreurEnvoi("La connexion n'a pas abouti");
        }
      } else {
        const chemin = etape === "code" ? "/two-factor/verify-totp" : "/two-factor/verify-backup-code";
        const r = await poster(chemin, { code: code.trim(), trustDevice: false });
        if (r.statut === 429) traiterBlocage(r.json);
        else if (r.statut === 200) window.location.assign(retour);
        else if (r.statut >= 500) setIndisponible(true);
        else if (r.statut === 401 && etape === "code" && /two.?factor|cookie|session/i.test(String(r.json?.message ?? ""))) {
          // Délai de la seconde étape dépassé : on recommence au mot de passe.
          setEtape("mdp");
          setCode("");
          setErreurs({ mdp: "Votre session a expiré. Reconnectez-vous pour retrouver l'usine." });
          setErreurEnvoi("La connexion n'a pas abouti");
        } else {
          setErreurs({ code: etape === "code" ? MESSAGES.code : MESSAGES.secours });
          setErreurEnvoi("La connexion n'a pas abouti");
        }
      }
    } catch {
      setIndisponible(true);
    } finally {
      setEnvoi(false);
    }
  }

  const desactive = envoi || bloque !== null;
  const minutes = bloque ? Math.max(1, Math.ceil((bloque.jusqua - maintenant) / 60_000)) : 0;
  const champ = (id: Champ) => ({
    "aria-invalid": erreurs[id] ? true : undefined,
    "aria-describedby": erreurs[id] ? `e-${id}` : undefined,
    className: `champ${erreurs[id] ? " champ-erreur" : ""}`,
    disabled: desactive,
  });

  return (
    <main className="connexion">
      <Guerite />
      <form className="panneau panneau-connexion" onSubmit={envoyer} noValidate aria-labelledby={etape === "mdp" ? "t-etape1" : "t-etape2"}>
        {expire ? <p className="aide">Votre session a expiré. Reconnectez-vous pour retrouver l&apos;usine.</p> : null}
        {erreurEnvoi ? (
          <div className="erreur-bloc encadre">
            <h2 ref={titreErreur} tabIndex={-1}>
              {erreurEnvoi}
            </h2>
            <ul>
              {Object.entries(erreurs).map(([k, v]) => (
                <li key={k}>
                  <a href={`#c-${k}`}>{v}</a>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
        {bloque ? (
          <div className="erreur-bloc encadre" role="alert">
            <p>{`Trop de tentatives. Réessayez dans ${minutes} min.`}</p>
          </div>
        ) : null}
        {indisponible ? (
          <div className="erreur-bloc encadre" role="alert">
            <p>{MESSAGES.indisponible}</p>
            <button type="submit" className="bouton">
              Réessayer
            </button>
          </div>
        ) : null}
        {etape === "mdp" ? (
          <>
            <h1 id="t-etape1">Pointer à l&apos;entrée</h1>
            <label htmlFor="c-email">Adresse e-mail</label>
            <input id="c-email" ref={champEmail} type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} {...champ("email")} />
            {erreurs.email ? (
              <p className="erreur" id="e-email">
                {erreurs.email}
              </p>
            ) : null}
            <label htmlFor="c-mdp">Mot de passe</label>
            <input id="c-mdp" type={voir ? "text" : "password"} autoComplete="current-password" value={mdp} onChange={(e) => setMdp(e.target.value)} {...champ("mdp")} />
            {erreurs.mdp ? (
              <p className="erreur" id="e-mdp">
                {erreurs.mdp}
              </p>
            ) : null}
            <button type="button" className="bouton bouton-texte" aria-pressed={voir} onClick={() => setVoir(!voir)}>
              Afficher le mot de passe
            </button>
            <button type="submit" className="bouton bouton-principal" disabled={desactive}>
              {envoi ? "Vérification…" : "Continuer"}
            </button>
          </>
        ) : (
          <>
            <h1 id="t-etape2" ref={titreEtape2} tabIndex={-1}>
              Second facteur
            </h1>
            <p>{etape === "code" ? "Saisissez le code à 6 chiffres affiché par votre application d'authentification." : "Saisissez l'un de vos codes de secours. Chaque code ne sert qu'une fois."}</p>
            <label htmlFor="c-code">{etape === "code" ? "Code" : "Code de secours"}</label>
            <input
              id="c-code"
              type="text"
              inputMode={etape === "code" ? "numeric" : "text"}
              autoComplete="one-time-code"
              maxLength={etape === "code" ? 6 : 32}
              value={code}
              onChange={(e) => setCode(e.target.value)}
              {...champ("code")}
            />
            {erreurs.code ? (
              <p className="erreur" id="e-code">
                {erreurs.code}
              </p>
            ) : null}
            <button type="submit" className="bouton bouton-principal" disabled={desactive}>
              {envoi ? "Vérification…" : "Entrer dans l'usine"}
            </button>
            <p className="liens-etape">
              <button
                type="button"
                className="bouton-lien"
                onClick={() => {
                  setEtape(etape === "code" ? "secours" : "code");
                  setCode("");
                  setErreurs({});
                  setErreurEnvoi(null);
                }}
              >
                {etape === "code" ? "Utiliser un code de secours" : "Utiliser le code de l'application"}
              </button>
              <button
                type="button"
                className="bouton-lien"
                onClick={() => {
                  setEtape("mdp");
                  setCode("");
                  setErreurs({});
                  setErreurEnvoi(null);
                }}
              >
                Revenir à l&apos;étape précédente
              </button>
            </p>
          </>
        )}
        <p className="pied-connexion">Accès réservé. Chaque connexion est enregistrée.</p>
      </form>
      <div className="cache" aria-live="polite" role="status">
        {annonce}
      </div>
    </main>
  );
}
