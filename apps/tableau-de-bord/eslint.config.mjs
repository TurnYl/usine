import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const config = [
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      // SEC-16 : aucun HTML construit depuis une donnée.
      "react/no-danger": "error",
      "no-restricted-properties": [
        "error",
        { property: "innerHTML", message: "SEC-16 : interdit." },
        { property: "outerHTML", message: "SEC-16 : interdit." },
      ],
      "no-restricted-syntax": [
        "error",
        { selector: "CallExpression[callee.property.name='raw'][callee.object.name='sql']", message: "SEC-18 : pas de sql.raw." },
        { selector: "CallExpression[callee.name='eval']", message: "Interdit." },
      ],
    },
  },
  { ignores: [".next/**", "node_modules/**", "playwright-report/**", "test-results/**", "src/scene/decor.generated.ts", "next-env.d.ts"] },
];
export default config;
