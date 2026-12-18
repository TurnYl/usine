/** Nœud du décor : [balise, attributs React, enfants], texte, ou marque où la scène insère des éléments vivants. */
export type Noeud = [string, Record<string, string>, Noeud[]] | string | { marque: string };
