import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const config = [
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      // Aucun HTML construit depuis une donnée (XSS).
      "react/no-danger": "error",
      "no-restricted-properties": [
        "error",
        { property: "innerHTML", message: "Interdit (XSS)." },
        { property: "outerHTML", message: "Interdit (XSS)." },
      ],
      "no-restricted-syntax": [
        "error",
        { selector: "CallExpression[callee.property.name='raw'][callee.object.name='sql']", message: "Pas de sql.raw : requêtes paramétrées." },
        { selector: "CallExpression[callee.name='eval']", message: "Interdit." },
      ],
    },
  },
  { ignores: [".next/**", "node_modules/**", "playwright-report/**", "test-results/**", ".lighthouseci/**", "next-env.d.ts"] },
];
export default config;
